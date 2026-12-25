import type { PlatformId } from './platforms';
import { getLiveReleaseSnapshot, mergeChangelogWithLiveReleases } from './releases';

export interface ChangelogEntry {
  version: string;
  date: string;
  platforms: PlatformId[];
  summary: string;
  releaseUrl?: string;
  added?: string[];
  improved?: string[];
  fixed?: string[];
}

/**
 * 更新日志统一数据源（按时间倒序）。
 * 所有版本均对应 kuailexiaopanxie/Suo 仓库已发布的真实 Git Tag 与 Release。
 * 若清空本数组，更新日志页面会自动展示「暂无正式更新」。
 */
export const CHANGELOG: ChangelogEntry[] = [
  {
    version: '1.0.15',
    date: '2026-12-25',
    platforms: ['ios', 'android', 'macos', 'windows'],
    summary: '提升手机端蓝牙信号采样与加密应答的稳定性，避免延迟回调干扰测距。',
    releaseUrl: 'https://github.com/kuailexiaopanxie/Suo/releases/tag/v1.0.15',
    fixed: [
      '修复手机端信号采集窗口结束后偶发延迟回调造成的测距波动',
      '强化单次加密挑战应答防重机制，提升日常连接可靠性',
    ],
  },
  {
    version: '1.0.14',
    date: '2026-12-25',
    platforms: ['macos', 'windows', 'ios', 'android'],
    summary: '优化高频感应模式下的蓝牙心跳调度，解决离开与靠近过程中的偶发卡顿。',
    releaseUrl: 'https://github.com/kuailexiaopanxie/Suo/releases/tag/v1.0.14',
    fixed: [
      '修复高频感应模式下的多点采样阻塞与心跳等待卡顿，离开锁屏与靠近唤醒更跟手',
    ],
  },
  {
    version: '1.0.13',
    date: '2026-12-25',
    platforms: ['macos', 'windows', 'ios', 'android'],
    summary: '升级蓝牙距离感应与实景标定算法，进一步提升离开与靠近判断的准确度。',
    releaseUrl: 'https://github.com/kuailexiaopanxie/Suo/releases/tag/v1.0.13',
    added: [
      '新增多通道连续采样与手机静止/移动姿态融合判断，减少静止放置时的信号抖动',
      '升级两点实景标定的空间信号拟合能力，更好适配不同大小的使用空间',
    ],
  },
  {
    version: '1.0.12',
    date: '2026-12-25',
    platforms: ['macos', 'windows', 'ios', 'android'],
    summary: '强化多设备蓝牙配对隔离与身份校验机制，提升并发守护安全性。',
    releaseUrl: 'https://github.com/kuailexiaopanxie/Suo/releases/tag/v1.0.12',
    fixed: [
      '隔离已失效的旧配对手机记录，增强电脑身份核验与每次连接刷新加密挑战值',
    ],
  },
  {
    version: '1.0.11',
    date: '2026-12-25',
    platforms: ['android', 'macos', 'windows'],
    summary: '修复部分安卓机型扫码兼容性问题，并统一多端设备提示文案。',
    releaseUrl: 'https://github.com/kuailexiaopanxie/Suo/releases/tag/v1.0.11',
    fixed: [
      '修复小米等安卓机型扫码时因相机画面行距填充导致的识别异常',
      '将部分提示文案中的设备称呼统一优化为更通用的「手机」',
    ],
  },
  {
    version: '1.0.10',
    date: '2026-12-25',
    platforms: ['ios', 'android', 'macos', 'windows'],
    summary: '桌面端重启后，iOS 与 Android 手机端自动恢复蓝牙订阅连接。',
    releaseUrl: 'https://github.com/kuailexiaopanxie/Suo/releases/tag/v1.0.10',
    fixed: [
      '修复桌面端退出重启后，手机伴侣端蓝牙 GATT 订阅未自动恢复的问题（同时覆盖 iOS 与 Android）',
    ],
  },
  {
    version: '1.0.9',
    date: '2026-12-24',
    platforms: ['windows'],
    summary: '修复 Windows 模式 A 锁屏插件全自动解锁与多实例通信桥接问题。',
    releaseUrl: 'https://github.com/kuailexiaopanxie/Suo/releases/tag/v1.0.9',
    fixed: [
      '修复 Windows 锁屏插件（CredentialProvider）在模式 A 下自动解锁异常的问题',
      '修复 Windows 端多实例命名管道桥接通信稳定性问题',
    ],
  },
  {
    version: '1.0.8',
    date: '2026-12-24',
    platforms: ['macos', 'windows', 'android'],
    summary: '菜单栏与托盘面板进一步精简瘦身，升级底部紧凑工具栏体验。',
    releaseUrl: 'https://github.com/kuailexiaopanxie/Suo/releases/tag/v1.0.8',
    improved: [
      'macOS 菜单栏与 Windows 托盘面板视觉进一步瘦身，信息层级更紧凑清晰',
      '底栏升级为悬停高亮的圆角小图标工具栏（刷新状态 / 齿轮设置 / 退出）',
    ],
  },
  {
    version: '1.0.7',
    date: '2026-12-24',
    platforms: ['macos', 'windows', 'android'],
    summary: '重构应用内更新入口位置，新增实时下载进度与网速反馈。',
    releaseUrl: 'https://github.com/kuailexiaopanxie/Suo/releases/tag/v1.0.7',
    added: [
      '应用内更新下载时实时展示下载进度百分比与当前网速',
    ],
    improved: [
      '将更新胶囊入口移至顶部守护开关左侧，状态更直观且不挤占主操作区',
    ],
    fixed: [
      '进一步修复 macOS 蓝牙配对密钥弹窗及部分场景下的自动更新衔接问题',
    ],
  },
  {
    version: '1.0.6',
    date: '2026-12-24',
    platforms: ['macos', 'windows', 'android'],
    summary: '优化自动检查更新与高速安全替换重启流程。',
    releaseUrl: 'https://github.com/kuailexiaopanxie/Suo/releases/tag/v1.0.6',
    improved: [
      '强化本机硬件加密存储蓝牙配对密钥的稳定性',
      '优化自动更新校验后的包体替换与重启速度',
    ],
    fixed: [
      '修复部分版本升级流程中自动检查更新状态异常的问题',
    ],
  },
  {
    version: '1.0.5',
    date: '2026-12-24',
    platforms: ['macos'],
    summary: '解决 macOS 退出重启后重复弹出钥匙串授权框的痛点。',
    releaseUrl: 'https://github.com/kuailexiaopanxie/Suo/releases/tag/v1.0.5',
    improved: [
      '将 32 字节蓝牙配对密钥迁移至本机硬件绑定的 AES-256-GCM 加密库，日常退出、重启与升级不再触发钥匙串弹窗',
      'Mac 开机登录密码继续严格隔离保存在系统登录钥匙串中',
    ],
    fixed: [
      '修复 macOS 端更新或重启应用后频繁弹出钥匙串确认框的问题',
    ],
  },
  {
    version: '1.0.4',
    date: '2026-12-24',
    platforms: ['macos'],
    summary: '适配新版 macOS 菜单栏弹窗渲染布局。',
    releaseUrl: 'https://github.com/kuailexiaopanxie/Suo/releases/tag/v1.0.4',
    fixed: [
      '修复 macOS 26/27 环境下菜单栏弹窗上下出现多余透明边距的显示问题',
    ],
  },
  {
    version: '1.0.3',
    date: '2026-12-24',
    platforms: ['android', 'macos', 'windows'],
    summary: '正式推出 Android 10+ 手机伴侣端「芝麻」，实现全生态跨平台连接。',
    releaseUrl: 'https://github.com/kuailexiaopanxie/Suo/releases/tag/v1.0.3',
    added: [
      '新增 Android 10+ 伴侣端「芝麻」（.apk 直接安装，免谷歌服务框架）',
      '支持安卓手机离线扫码同时守护多台 MacBook 与 Windows 笔记本',
      '内置国产机型后台防杀保活设置引导与应用内 SHA-256 一键更新',
    ],
  },
  {
    version: '1.0.2',
    date: '2026-12-24',
    platforms: ['macos', 'windows'],
    summary: '新增 macOS 本机固定签名证书支持，并优化双桌面端界面细节。',
    releaseUrl: 'https://github.com/kuailexiaopanxie/Suo/releases/tag/v1.0.2',
    added: [
      'macOS 端新增本机固定签名证书安装能力，减少后续升级时的重复系统授权提示',
    ],
    improved: [
      '精简 macOS 菜单栏与 Windows 托盘面板底部布局',
    ],
  },
  {
    version: '1.0.1',
    date: '2026-12-24',
    platforms: ['macos', 'windows'],
    summary: 'macOS 与 Windows 桌面端接入应用内 SHA-256 校验自动升级。',
    releaseUrl: 'https://github.com/kuailexiaopanxie/Suo/releases/tag/v1.0.1',
    added: [
      'macOS 与 Windows 均接入统一版本清单，下载校验 SHA-256 后支持应用内一键升级',
      'Windows 模式 B 支持零 UAC 原地替换，模式 A 支持一键授权免重启热更新插件',
    ],
  },
  {
    version: '1.0.0',
    date: '2026-12-24',
    platforms: ['macos', 'windows', 'ios'],
    summary: '芝麻开门首个公开版本发布，覆盖 macOS、Windows 与 iOS 伴侣端。',
    releaseUrl: 'https://github.com/kuailexiaopanxie/Suo/releases/tag/v1.0.0',
    added: [
      '发布 macOS Apple Silicon 原生菜单栏守护端（离席自动锁屏 / 靠近自动唤醒解锁）',
      '发布 Windows x64 桌面端，同时内置免管理员模式 B 与原生锁屏插件模式 A',
      '提供 iOS 17+ 手机伴侣端「芝麻」源码工程，支持多电脑 BLE 加密心跳守护',
      '实现纯本地 32 字节二维码密钥交换、HMAC-SHA256 防重放、三档距离预设与两步实景标定',
    ],
  },
];

/**
 * 构建期将 Suo 仓库真实 GitHub Releases 与本地中文精选日志自动合并，
 * 后续发布任意新版本（如 v1.0.11+）均会自动出现在更新日志页。
 */
export async function getSyncedChangelog(): Promise<ChangelogEntry[]> {
  const live = await getLiveReleaseSnapshot();
  return mergeChangelogWithLiveReleases(CHANGELOG, live);
}
