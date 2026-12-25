import { PLATFORMS, type Platform } from './platforms';
import { getLiveReleaseSnapshot } from './releases';

export interface ReleaseOverview {
  latestVersion: string;
  publishedAt: string;
  checksumsUrl: string;
  releasePageUrl: string;
  manifestUrl: string;
  hostingNote: string;
  syncSource: 'github-api' | 'fallback';
}

export const LATEST_RELEASE: ReleaseOverview = {
  latestVersion: '1.0.10',
  publishedAt: '2026-12-25',
  checksumsUrl:
    'https://github.com/kuailexiaopanxie/Suo/releases/latest/download/SHA256SUMS.txt',
  releasePageUrl: 'https://github.com/kuailexiaopanxie/Suo/releases/latest',
  manifestUrl:
    'https://github.com/kuailexiaopanxie/Suo/releases/latest/download/update-manifest.json',
  hostingNote:
    '当前安装包统一托管于 GitHub Releases，官网构建时自动同步最新版本；后续可按需平滑切换至独立 Cloudflare R2 节点。',
  syncSource: 'fallback',
};

export async function getLatestReleaseOverview(): Promise<ReleaseOverview> {
  const live = await getLiveReleaseSnapshot();
  return {
    latestVersion: live.version,
    publishedAt: live.publishedAt,
    checksumsUrl: live.checksumsUrl,
    releasePageUrl: live.releasePageUrl,
    manifestUrl: live.manifestUrl,
    hostingNote: LATEST_RELEASE.hostingNote,
    syncSource: live.source,
  };
}

export const DOWNLOAD_PLATFORMS: Platform[] = PLATFORMS;

export function getAvailablePlatformCount(): number {
  return PLATFORMS.filter((p) => p.status === 'available').length;
}
