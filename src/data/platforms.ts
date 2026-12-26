import { getLiveReleaseSnapshot } from './releases';

export type PlatformId = 'macos' | 'windows' | 'ios' | 'android';

export type PlatformStatus =
  | 'available'
  | 'testing'
  | 'coming-soon'
  | 'unavailable';

export interface SecondaryDownload {
  label: string;
  url: string;
  format: string;
  fileSize: string;
}

export interface StoreChannelStatus {
  name: string;
  statusLabel: string;
  url?: string;
}

export interface Platform {
  id: PlatformId;
  name: string;
  shortName: string;
  operatingSystem: string;
  deviceCategory: 'desktop' | 'mobile';
  appRole: string;
  appBadge: 'door' | 'sesame';
  status: PlatformStatus;
  version?: string;
  releaseDate?: string;
  downloadUrl?: string;
  downloadLabel?: string;
  packageFormat?: string;
  fileSize?: string;
  sha256?: string;
  secondaryDownload?: SecondaryDownload;
  storeUrl?: string;
  storeChannels?: StoreChannelStatus[];
  guideUrl: string;
  requirements?: string;
  description: string;
  highlights: string[];
  installSummary: string[];
  releaseNotes?: string;
}

export const STATUS_META: Record<
  PlatformStatus,
  { label: string; shortLabel: string; tone: 'emerald' | 'amber' | 'slate' | 'muted' }
> = {
  available: {
    label: '已正式发布',
    shortLabel: '已发布',
    tone: 'emerald',
  },
  testing: {
    label: '测试中',
    shortLabel: '测试中',
    tone: 'amber',
  },
  'coming-soon': {
    label: '即将推出',
    shortLabel: '即将推出',
    tone: 'slate',
  },
  unavailable: {
    label: '暂不可用',
    shortLabel: '暂不可用',
    tone: 'muted',
  },
};

export interface PlatformAction {
  label: string;
  href?: string;
  disabled: boolean;
  external: boolean;
  isGuideFallback: boolean;
}

/**
 * 统一计算各平台主入口按钮状态：
 * - 当 downloadUrl / storeUrl 均为空时，绝不生成可点击的假下载链接。
 */
export function getPlatformAction(platform: Platform): PlatformAction {
  const directUrl = platform.downloadUrl || platform.storeUrl;

  if (platform.status === 'available') {
    if (directUrl) {
      return {
        label: platform.downloadLabel || `下载 ${platform.name} 版`,
        href: directUrl,
        disabled: false,
        external: true,
        isGuideFallback: false,
      };
    }
    return {
      label: '下载地址配置中',
      disabled: true,
      external: false,
      isGuideFallback: false,
    };
  }

  if (platform.status === 'testing') {
    if (directUrl) {
      return {
        label: platform.downloadLabel || '参与测试',
        href: directUrl,
        disabled: false,
        external: true,
        isGuideFallback: false,
      };
    }
    return {
      label: '查看测试安装指南',
      href: platform.guideUrl,
      disabled: false,
      external: false,
      isGuideFallback: true,
    };
  }

  if (platform.status === 'coming-soon') {
    return {
      label: '即将推出',
      disabled: true,
      external: false,
      isGuideFallback: false,
    };
  }

  return {
    label: '暂不可用',
    disabled: true,
    external: false,
    isGuideFallback: false,
  };
}

/**
 * 四平台唯一数据源。
 * 所有版本号、下载地址、系统要求、发布状态均严格依据真实发布资产维护，
 * 未来切换至 Cloudflare R2（如 https://download.zhimakai.men/...）或发布新版本时，
 * 只需修改本文件即可同步全站。
 */
export const PLATFORMS: Platform[] = [
  {
    id: 'macos',
    name: 'macOS',
    shortName: 'macOS',
    operatingSystem: 'macOS 14 Sonoma 及以上（Apple Silicon）',
    deviceCategory: 'desktop',
    appRole: '电脑守护端 · 菜单栏常驻',
    appBadge: 'door',
    status: 'available',
    version: '1.0.8',
    releaseDate: '2026-12-24',
    downloadUrl:
      'https://github.com/kuailexiaopanxie/Suo/releases/download/v1.0.8/OpenSesame-macOS-arm64.dmg',
    downloadLabel: '下载 DMG 安装包',
    packageFormat: '.dmg（另有 .zip）',
    fileSize: '1.27 MB',
    sha256: 'ad9443e1a792ef106591bb8109eabe57bf815a427da23b5e459cfd5681483579',
    secondaryDownload: {
      label: '下载 ZIP 压缩包',
      url: 'https://github.com/kuailexiaopanxie/Suo/releases/download/v1.0.8/OpenSesame-macOS-arm64.zip',
      format: '.zip',
      fileSize: '0.83 MB',
    },
    guideUrl: '/guide#macos',
    requirements: 'macOS 14.0+，Apple Silicon（M 系列芯片），蓝牙已开启',
    description:
      '原生极简菜单栏应用，不占 Dock 栏空间。支持离席自动锁屏、靠近唤醒/自动解锁、键鼠防误锁与笔记本合盖休眠保护。',
    highlights: [
      '原生菜单栏轻量常驻，32 字节密钥存于本机硬件绑定加密库',
      '内置三档距离预设与两步实景标定，动态过滤蓝牙信号抖动',
      '支持应用内 SHA-256 校验一键检查更新',
    ],
    installSummary: [
      '下载 OpenSesame-macOS-arm64.dmg 并将 Suo.app 拖入「应用程序」',
      '首次打开若遇本地签名提示，可按使用指南在终端执行一次 xattr -cr',
      '授予蓝牙权限后生成配对二维码，使用手机伴侣端扫码绑定',
    ],
    releaseNotes:
      '菜单栏面板进一步精简瘦身，底栏升级为悬停圆角小图标工具栏（刷新 / 设置 / 退出），优化应用内更新与本地密钥存储体验。',
  },
  {
    id: 'windows',
    name: 'Windows',
    shortName: 'Windows',
    operatingSystem: 'Windows 10（2004+）/ Windows 11（x64）',
    deviceCategory: 'desktop',
    appRole: '电脑守护端 · 托盘与系统服务',
    appBadge: 'door',
    status: 'available',
    version: '1.0.16',
    releaseDate: '2026-12-26',
    downloadUrl:
      'https://github.com/kuailexiaopanxie/Suo/releases/download/v1.0.16/OpenSesame-Setup-x64.exe',
    downloadLabel: '下载 Windows 安装包',
    packageFormat: '.exe 图形化安装向导（含模式 B 与模式 A）',
    fileSize: '102.4 MB',
    sha256: '9e2c5152eae711060498cec3c606c2ea2e1739a1aa4db8ae17306efcfef2d92f',
    guideUrl: '/guide#windows',
    requirements:
      'Windows 10（Build 19041+）或 Windows 11 64 位，支持 BLE 外设角色的蓝牙 4.0+ 适配器',
    description:
      '专为 Windows 笔记本与台式机打造，标准图形化安装向导，内置轻量守护模式 B 与全自动解锁模式 A，随时按需切换。',
    highlights: [
      '标准 .exe 安装向导，支持快捷方式创建与系统「已安装的应用」一键卸载',
      '模式 B 轻量开箱即用，模式 A 提供原生锁屏插件走近自动解锁',
      '支持合盖防放包发热、会议/全屏暂缓保护与 DPAPI 本机加密存储',
    ],
    installSummary: [
      '下载并双击运行 OpenSesame-Setup-x64.exe，按安装向导完成安装',
      '向导内直接选择模式 B（轻量守护）或模式 A（全自动无感解锁）',
      '在系统托盘打开「扫码配对与设置」，使用手机伴侣端扫码即可完成绑定',
    ],
    releaseNotes:
      '同步升级托盘精简底栏工具栏，保持与 macOS、Android、iOS 统一加密协议与热更新体验。',
  },
  {
    id: 'ios',
    name: 'iOS',
    shortName: 'iOS',
    operatingSystem: 'iOS 17.0 及以上（iPhone）',
    deviceCategory: 'mobile',
    appRole: '手机钥匙伴侣端 ·「芝麻」',
    appBadge: 'sesame',
    status: 'testing',
    version: undefined,
    releaseDate: undefined,
    downloadUrl: undefined,
    storeUrl: undefined,
    packageFormat: 'Xcode 源码签名（App Store / TestFlight 筹备中）',
    storeChannels: [
      { name: 'App Store', statusLabel: '即将推出' },
      { name: 'TestFlight', statusLabel: '准备中' },
    ],
    guideUrl: '/guide#ios',
    requirements: 'iOS 17.0 及以上 iPhone；当前阶段需使用 Mac + Xcode 15/16 签名安装',
    description:
      '随身携带的智能蓝牙钥匙「芝麻」，无需绑定云端账号，一部 iPhone 可同时守护多台 MacBook 与 Windows 电脑。',
    highlights: [
      '支持 Face ID / Touch ID 一键远程开门与手动锁屏',
      '支持 180 秒限时光学二维码离线认主，32 字节密钥仅存本机钥匙串',
      'App Store 与 TestFlight 分发渠道筹备中，现可通过源码在真机体验',
    ],
    installSummary: [
      'App Store 正式版与 TestFlight 公测链接尚未开放，暂不提供直接商店下载',
      '开发者或进阶用户可在 Mac 上用 Xcode 打开 iOSCompanion 项目真机编译安装',
      '打开应用授予蓝牙与相机权限，扫描电脑端二维码即可开始守护',
    ],
    releaseNotes:
      '当前已支持多电脑并发守护与动态蓝牙心跳，App Store 及 TestFlight 通道正在筹备发布。',
  },
  {
    id: 'android',
    name: 'Android',
    shortName: 'Android',
    operatingSystem: 'Android 10 及以上',
    deviceCategory: 'mobile',
    appRole: '手机钥匙伴侣端 ·「芝麻」',
    appBadge: 'sesame',
    status: 'available',
    version: '1.0.8',
    releaseDate: '2026-12-24',
    downloadUrl:
      'https://github.com/kuailexiaopanxie/Suo/releases/download/v1.0.8/OpenSesame-Android.apk',
    downloadLabel: '下载 Android APK',
    packageFormat: '.apk（直接安装，免谷歌服务框架）',
    fileSize: '45.0 MB',
    sha256: '9b7aaf885024bd25ed11baf5c80875caedff72d4a583814898efe895a9b63835',
    storeChannels: [
      { name: 'Google Play', statusLabel: '即将推出' },
      { name: '直接安装包 (.apk)', statusLabel: '已发布 v1.0.8' },
    ],
    guideUrl: '/guide#android',
    requirements: 'Android 10（API 29）及以上，支持低功耗蓝牙（BLE），无需谷歌服务框架',
    description:
      '原生 Kotlin 打造的安卓随身钥匙「芝麻」，免谷歌框架即可运行，支持离线扫码、后台防杀保活引导与多台电脑并发守护。',
    highlights: [
      'Android 12+ 仅申请蓝牙连接权限（声明无需定位），克制保护隐私',
      '内置国产机型电池优化与后台保活快捷跳转入口',
      '支持应用内检查更新与 SHA-256 校验，一部手机同守 Mac 与 Windows',
    ],
    installSummary: [
      '下载 OpenSesame-Android.apk 并在手机上允许安装未知来源应用',
      '打开应用授予蓝牙与扫码相机权限，建议开启「忽略电池优化」保活',
      '扫描电脑端二维码完成认主，可随时点「+ 添加电脑」守护多台设备',
    ],
    releaseNotes:
      '与 v1.0.8 桌面端保持协议同步，支持离线扫码配对、多电脑并发连接及应用内一键升级。',
  },
];

export function getPlatformById(id: PlatformId): Platform {
  const found = PLATFORMS.find((item) => item.id === id);
  if (!found) {
    throw new Error(`Unknown platform id: ${id}`);
  }
  return found;
}

/**
 * 构建期自动同步各平台最新版本、真实下载直链与文件体积。
 * 平台发布状态（例如 iOS 仍处于 testing）继续由 PLATFORMS 显式掌控，绝不自动误发布。
 */
export async function getSyncedPlatforms(): Promise<Platform[]> {
  const live = await getLiveReleaseSnapshot();

  return PLATFORMS.map((platform) => {
    if (platform.status !== 'available') {
      return platform;
    }

    if (platform.id === 'macos') {
      return {
        ...platform,
        version: live.version,
        releaseDate: live.publishedAt,
        downloadUrl: live.assets.macosDmg?.url || platform.downloadUrl,
        fileSize: live.assets.macosDmg?.fileSize || platform.fileSize,
        secondaryDownload: live.assets.macosZip
          ? {
              label: '下载 ZIP 压缩包',
              url: live.assets.macosZip.url,
              format: '.zip',
              fileSize: live.assets.macosZip.fileSize,
            }
          : platform.secondaryDownload,
      };
    }

    if (platform.id === 'windows') {
      return {
        ...platform,
        version: live.version,
        releaseDate: live.publishedAt,
        downloadUrl: live.assets.windowsInstaller?.url || platform.downloadUrl,
        fileSize: live.assets.windowsInstaller?.fileSize || platform.fileSize,
      };
    }

    if (platform.id === 'android') {
      return {
        ...platform,
        version: live.version,
        releaseDate: live.publishedAt,
        downloadUrl: live.assets.androidApk?.url || platform.downloadUrl,
        fileSize: live.assets.androidApk?.fileSize || platform.fileSize,
        storeChannels: [
          { name: 'Google Play', statusLabel: '即将推出' },
          { name: '直接安装包 (.apk)', statusLabel: `已发布 v${live.version}` },
        ],
      };
    }

    return platform;
  });
}
