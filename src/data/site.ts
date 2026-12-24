export interface SiteConfig {
  brandZh: string;
  brandEn: string;
  brandLogoEn: string;
  domain: string;
  siteUrl: string;
  tagline: string;
  heroTitle: string;
  heroEnTagline: string;
  heroSubtitle: string;
  defaultDescription: string;
  githubProductRepo: string;
  githubReleasesUrl: string;
  githubIssuesUrl: string;
  githubWebsiteRepo: string;
  /**
   * 官方联系邮箱：确认后填入真实地址（例如 "hi@zhimakai.men"）。
   * 留空时页面自动显示占位提示，绝不伪造邮箱。
   */
  contactEmail?: string;
  /**
   * 未来启用 Cloudflare R2 下载域名时可在此记录（例如 "https://download.zhimakai.men"）。
   */
  r2DownloadBaseUrl?: string;
  copyrightYear: string;
}

export const SITE: SiteConfig = {
  brandZh: '芝麻开门',
  brandEn: 'zhimakaimen',
  brandLogoEn: 'ZhimaKaimen',
  domain: 'zhimakai.men',
  siteUrl: 'https://zhimakai.men',
  tagline: '让设备连接更智能，让离开更自由。',
  heroTitle: '放心离开，连接始终在。',
  heroEnTagline: 'Stay Connected. Leave Freely.',
  heroSubtitle:
    '芝麻开门，让你的设备连接更加智能。跨越 macOS、Windows、iOS 与 Android，探索更自然的设备协同体验。',
  defaultDescription:
    '芝麻开门（zhimakaimen）是一款跨平台智能蓝牙钥匙与设备连接、守护产品，全面覆盖 macOS、Windows、iOS 与 Android，让离开更安心，让设备连接更自然。',
  githubProductRepo: 'https://github.com/kuailexiaopanxie/Suo',
  githubReleasesUrl: 'https://github.com/kuailexiaopanxie/Suo/releases',
  githubIssuesUrl: 'https://github.com/kuailexiaopanxie/Suo/issues',
  githubWebsiteRepo: 'https://github.com/kuailexiaopanxie/zhimakaimen',
  contactEmail: undefined,
  r2DownloadBaseUrl: undefined,
  copyrightYear: '2026',
};
