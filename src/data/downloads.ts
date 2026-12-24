import { PLATFORMS, type Platform } from './platforms';

export interface ReleaseOverview {
  latestVersion: string;
  publishedAt: string;
  checksumsUrl: string;
  releasePageUrl: string;
  manifestUrl: string;
  hostingNote: string;
}

export const LATEST_RELEASE: ReleaseOverview = {
  latestVersion: '1.0.8',
  publishedAt: '2026-12-24',
  checksumsUrl:
    'https://github.com/kuailexiaopanxie/Suo/releases/download/v1.0.8/SHA256SUMS.txt',
  releasePageUrl: 'https://github.com/kuailexiaopanxie/Suo/releases/tag/v1.0.8',
  manifestUrl:
    'https://github.com/kuailexiaopanxie/Suo/releases/download/v1.0.8/update-manifest.json',
  hostingNote:
    '当前安装包统一托管于 GitHub Releases 并附完整 SHA-256 校验文件；后续可按需平滑切换至独立 Cloudflare R2 加速节点。',
};

export const DOWNLOAD_PLATFORMS: Platform[] = PLATFORMS;

export function getAvailablePlatformCount(): number {
  return PLATFORMS.filter((p) => p.status === 'available').length;
}
