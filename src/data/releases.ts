import type { PlatformId } from './platforms';
import type { ChangelogEntry } from './changelog';

const GITHUB_OWNER = 'kuailexiaopanxie';
const GITHUB_REPO = 'Suo';
const RELEASES_API_URL = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases?per_page=30`;

interface GitHubAsset {
  name: string;
  size: number;
  browser_download_url: string;
}

interface GitHubRelease {
  tag_name: string;
  name: string | null;
  draft: boolean;
  prerelease: boolean;
  published_at: string | null;
  html_url: string;
  body: string | null;
  assets: GitHubAsset[];
}

interface UpdateManifest {
  version?: string;
  tag?: string;
  publishedAt?: string;
  notes?: string;
  releaseUrl?: string;
}

export interface AssetSnapshot {
  url: string;
  fileSize: string;
}

export interface LiveReleaseSnapshot {
  version: string;
  tag: string;
  publishedAt: string;
  releasePageUrl: string;
  checksumsUrl: string;
  manifestUrl: string;
  notes?: string;
  assets: {
    macosDmg?: AssetSnapshot;
    macosZip?: AssetSnapshot;
    windowsInstaller?: AssetSnapshot;
    androidApk?: AssetSnapshot;
  };
  allReleases: GitHubRelease[];
  manifestNotesByTag: Record<string, string>;
  source: 'github-api' | 'fallback';
}

/**
 * 兜底快照（仅在构建时 GitHub API 临时不可达或限流时启用，确保构建永不失败）。
 */
const FALLBACK_SNAPSHOT: LiveReleaseSnapshot = {
  version: '1.0.16',
  tag: 'v1.0.16',
  publishedAt: '2026-12-26',
  releasePageUrl: `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/tag/v1.0.16`,
  checksumsUrl: `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest/download/SHA256SUMS.txt`,
  manifestUrl: `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest/download/update-manifest.json`,
  notes: '新增 Windows 图形化安装向导（Inno Setup），支持手机端小 MTU 自动分片写入及 macOS 蓝牙广播自愈',
  assets: {
    macosDmg: {
      url: `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest/download/OpenSesame-macOS-arm64.dmg`,
      fileSize: '1.24 MB',
    },
    macosZip: {
      url: `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest/download/OpenSesame-macOS-arm64.zip`,
      fileSize: '0.82 MB',
    },
    windowsInstaller: {
      url: `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest/download/OpenSesame-Setup-x64.exe`,
      fileSize: '102.4 MB',
    },
    androidApk: {
      url: `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest/download/OpenSesame-Android.apk`,
      fileSize: '43.0 MB',
    },
  },
  allReleases: [],
  manifestNotesByTag: {},
  source: 'fallback',
};

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '待确认';
  const mb = bytes / (1024 * 1024);
  if (mb >= 10) return `${mb.toFixed(1)} MB`;
  return `${mb.toFixed(2)} MB`;
}

function findAsset(assets: GitHubAsset[], exactName: string): AssetSnapshot | undefined {
  const match = assets.find((a) => a.name === exactName);
  if (!match) return undefined;
  return {
    url: match.browser_download_url,
    fileSize: formatFileSize(match.size),
  };
}

function detectPlatformsFromAssets(assets: GitHubAsset[]): PlatformId[] {
  const set = new Set<PlatformId>();
  for (const asset of assets) {
    if (/macOS/i.test(asset.name)) set.add('macos');
    if (/Windows|Setup-x64\.exe|\.exe$/i.test(asset.name)) set.add('windows');
    if (/Android/i.test(asset.name)) set.add('android');
    if (/iOS/i.test(asset.name)) set.add('ios');
  }
  return set.size > 0 ? Array.from(set) : ['macos', 'windows', 'android'];
}

async function fetchJsonWithTimeout<T>(url: string, headers: Record<string, string>, timeoutMs = 8000): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers, signal: controller.signal });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

let cachedPromise: Promise<LiveReleaseSnapshot> | null = null;

/**
 * 构建期单次拉取 Suo 仓库 GitHub Releases（同一次构建内全站复用缓存）。
 */
export function getLiveReleaseSnapshot(): Promise<LiveReleaseSnapshot> {
  if (!cachedPromise) {
    cachedPromise = loadReleaseSnapshot();
  }
  return cachedPromise;
}

async function loadReleaseSnapshot(): Promise<LiveReleaseSnapshot> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'zhimakaimen-website-builder',
  };
  const token = typeof process !== 'undefined' ? process.env.GITHUB_TOKEN : undefined;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const rawReleases = await fetchJsonWithTimeout<GitHubRelease[]>(RELEASES_API_URL, headers, 9000);
  if (!Array.isArray(rawReleases) || rawReleases.length === 0) {
    console.warn('[release-sync] GitHub Releases API unavailable; using fallback snapshot v' + FALLBACK_SNAPSHOT.version);
    return FALLBACK_SNAPSHOT;
  }

  const published = rawReleases.filter((r) => !r.draft && !r.prerelease && r.tag_name);
  if (published.length === 0) {
    return FALLBACK_SNAPSHOT;
  }

  const latest = published[0];
  const version = latest.tag_name.replace(/^v/i, '');
  const publishedAt = (latest.published_at || FALLBACK_SNAPSHOT.publishedAt).slice(0, 10);

  // 拉取最新前 8 个版本的 update-manifest.json 摘要（并发、容错）
  const manifestNotesByTag: Record<string, string> = {};
  const manifestTargets = published.slice(0, 8);
  await Promise.all(
    manifestTargets.map(async (rel) => {
      const mAsset = rel.assets.find((a) => a.name === 'update-manifest.json');
      if (!mAsset) return;
      const manifest = await fetchJsonWithTimeout<UpdateManifest>(
        mAsset.browser_download_url,
        { 'User-Agent': 'zhimakaimen-website-builder' },
        5000
      );
      if (manifest?.notes && manifest.notes.trim()) {
        manifestNotesByTag[rel.tag_name] = manifest.notes.trim();
      }
    })
  );

  const macosDmg = findAsset(latest.assets, 'OpenSesame-macOS-arm64.dmg');
  const macosZip = findAsset(latest.assets, 'OpenSesame-macOS-arm64.zip');
  const windowsInstaller =
    findAsset(latest.assets, 'OpenSesame-Setup-x64.exe') ||
    findAsset(latest.assets, 'OpenSesame-Windows-x64.zip');
  const androidApk = findAsset(latest.assets, 'OpenSesame-Android.apk');
  const checksumsAsset = latest.assets.find((a) => a.name === 'SHA256SUMS.txt');
  const manifestAsset = latest.assets.find((a) => a.name === 'update-manifest.json');

  return {
    version,
    tag: latest.tag_name,
    publishedAt,
    releasePageUrl: latest.html_url,
    checksumsUrl:
      checksumsAsset?.browser_download_url ||
      `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/download/${latest.tag_name}/SHA256SUMS.txt`,
    manifestUrl:
      manifestAsset?.browser_download_url ||
      `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/download/${latest.tag_name}/update-manifest.json`,
    notes: manifestNotesByTag[latest.tag_name],
    assets: {
      macosDmg: macosDmg || FALLBACK_SNAPSHOT.assets.macosDmg,
      macosZip: macosZip || FALLBACK_SNAPSHOT.assets.macosZip,
      windowsInstaller: windowsInstaller || FALLBACK_SNAPSHOT.assets.windowsInstaller,
      androidApk: androidApk || FALLBACK_SNAPSHOT.assets.androidApk,
    },
    allReleases: published,
    manifestNotesByTag,
    source: 'github-api',
  };
}

function buildFriendlyChineseSummary(rawNote: string): {
  summary: string;
  kind: 'added' | 'improved' | 'fixed';
} {
  const trimmed = rawNote.trim();
  const isFeat = /^feat(\(|:)/i.test(trimmed);
  const isFix = /^fix(\(|:)/i.test(trimmed);
  const kind: 'added' | 'improved' | 'fixed' = isFeat ? 'added' : isFix ? 'fixed' : 'improved';

  // 若原始 Tag 说明本身含中文，直接展示清理前缀后的中文说明
  if (/[\u4e00-\u9fff]/.test(trimmed)) {
    const clean = trimmed.replace(/^(feat|fix|chore|refactor|perf|ci|docs)(\([^)]+\))?:\s*/i, '');
    return { summary: clean, kind };
  }

  // 若原始说明是纯英文开发 Commit，自动映射为通俗友好的中文摘要，避免英文术语直接暴露给普通用户
  const scopeMatch = trimmed.match(/^[a-z]+\(([^)]+)\):/i);
  const scope = (scopeMatch?.[1] || '').toLowerCase();

  const scopeLabels: Record<string, string> = {
    ble: '蓝牙近场感应与连接',
    mobile: '手机伴侣端',
    android: 'Android 端',
    ios: 'iOS 端',
    macos: 'macOS 端',
    mac: 'macOS 端',
    windows: 'Windows 端',
    win: 'Windows 端',
    ui: '界面与交互',
    updater: '应用内更新',
    security: '安全防护',
  };

  const subject = scopeLabels[scope] || '跨平台';
  if (isFeat) {
    return { summary: `${subject}新增能力与使用体验升级。`, kind };
  }
  if (isFix) {
    return { summary: `${subject}问题修复与连接稳定性优化。`, kind };
  }
  return { summary: `${subject}细节打磨与稳定性优化。`, kind };
}

/**
 * 将动态拉取到的 GitHub Releases 与本地精选中文日志合并，
 * 确保任意未来新发版本无需修改官网代码即可自动出现在 /changelog。
 */
export function mergeChangelogWithLiveReleases(
  curated: ChangelogEntry[],
  snapshot: LiveReleaseSnapshot
): ChangelogEntry[] {
  if (snapshot.allReleases.length === 0) {
    return curated;
  }

  const curatedByVersion = new Map<string, ChangelogEntry>(
    curated.map((entry) => [entry.version, entry])
  );

  const merged: ChangelogEntry[] = [];
  const seenVersions = new Set<string>();

  for (const rel of snapshot.allReleases) {
    const ver = rel.tag_name.replace(/^v/i, '');
    seenVersions.add(ver);

    const existing = curatedByVersion.get(ver);
    if (existing) {
      merged.push({
        ...existing,
        date: (rel.published_at || existing.date).slice(0, 10),
        releaseUrl: rel.html_url || existing.releaseUrl,
      });
      continue;
    }

    const rawNote = snapshot.manifestNotesByTag[rel.tag_name] || '';
    const { summary } = rawNote
      ? buildFriendlyChineseSummary(rawNote)
      : { summary: '跨平台同步更新与稳定性优化。' };

    // 仅展示简洁中文摘要，避免把同一句话重复渲染成标题+列表两遍
    merged.push({
      version: ver,
      date: (rel.published_at || snapshot.publishedAt).slice(0, 10),
      platforms: detectPlatformsFromAssets(rel.assets),
      summary,
      releaseUrl: rel.html_url,
    });
  }

  // 保留本地已有但未在当前 API 页返回的旧版本（如 v1.0.5 / v1.0.6）
  for (const entry of curated) {
    if (!seenVersions.has(entry.version)) {
      merged.push(entry);
    }
  }

  return merged.sort((a, b) => compareSemverDesc(a.version, b.version));
}

function compareSemverDesc(a: string, b: string): number {
  const pa = a.split('.').map((n) => Number.parseInt(n, 10) || 0);
  const pb = b.split('.').map((n) => Number.parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const diff = (pb[i] || 0) - (pa[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}
