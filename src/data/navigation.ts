export interface NavItem {
  label: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: NavItem[];
}

export const HEADER_NAV: NavItem[] = [
  { label: '产品', href: '/product' },
  { label: '下载', href: '/download' },
  { label: '使用指南', href: '/guide' },
  { label: '更新日志', href: '/changelog' },
  { label: '关于我们', href: '/contact' },
];

export const HEADER_CTA: NavItem = {
  label: '下载体验',
  href: '/download',
};

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: '产品与平台',
    links: [
      { label: '产品介绍', href: '/product' },
      { label: 'macOS 下载', href: '/download#macos' },
      { label: 'Windows 下载', href: '/download#windows' },
      { label: 'iOS 伴侣端', href: '/download#ios' },
      { label: 'Android 伴侣端', href: '/download#android' },
    ],
  },
  {
    title: '文档与动态',
    links: [
      { label: '入门与权限指南', href: '/guide#getting-started' },
      { label: '跨平台配对指南', href: '/guide#cross-platform' },
      { label: '常见问题排查', href: '/guide#troubleshooting' },
      { label: '更新日志', href: '/changelog' },
    ],
  },
  {
    title: '支持与合规',
    links: [
      { label: '隐私政策', href: '/privacy' },
      { label: '联系我们', href: '/contact' },
      { label: '产品反馈与 Issue', href: '/contact#channels' },
    ],
  },
];
