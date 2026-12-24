import { SITE } from './site';

export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

export const HEADER_NAV: NavItem[] = [
  { label: '使用指南', href: '/guide' },
  { label: '常见问题', href: '/#faq' },
];

export const HEADER_CTA: NavItem = {
  label: '免费下载',
  href: '/#download',
};

export const FOOTER_LINKS: NavItem[] = [
  { label: '使用指南', href: '/guide' },
  { label: '更新日志', href: '/changelog' },
  { label: '隐私政策', href: '/privacy' },
  { label: 'GitHub 反馈', href: SITE.githubIssuesUrl, external: true },
];
