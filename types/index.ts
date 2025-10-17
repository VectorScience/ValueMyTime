// 用户设置类型
export interface UserColorSettings {
  workPrimary: string
  slackPrimary: string
}

export interface UserSettings {
  annualIncome: number
  workHours: number
  workDays: number
  hourlyRate: number
  perSecondRate: number
  colors?: UserColorSettings
  // 新增：用户选择的主题类型（可选）
  theme?: ThemeType
}

// 计时器模式类型
export type TimerMode = 'work' | 'slack'

// 主题类型
export type ThemeType = 'classic' | 'modern'

// 模式配色接口
export interface ModeColors {
  primary: string
  background: string
  text: string
  button: string
  buttonHover: string
  accent: string
  icon: string
}

// 主题配置接口
export interface ThemeConfig {
  name: string
  displayName: string
  work: ModeColors
  slack: ModeColors
}

// 计时器状态类型
export interface TimerState {
  isRunning: boolean
  elapsedTime: number
  totalEarnings: number
  startTime?: number
  mode: TimerMode
}

// 本地存储键名
export const STORAGE_KEYS = {
  ANNUAL_INCOME: 'annualIncome',
  WORK_HOURS: 'workHours',
  WORK_DAYS: 'workDays',
  HOURLY_RATE: 'hourlyRate',
  PER_SECOND_RATE: 'perSecondRate',
  ELAPSED_TIME: 'elapsedTime',
  TOTAL_EARNINGS: 'totalEarnings',
  WORK_PRIMARY_COLOR: 'workPrimaryColor',
  SLACK_PRIMARY_COLOR: 'slackPrimaryColor',
  // 新增：主题类型键
  THEME_TYPE: 'themeType',
} as const

// 功能卡片类型
export interface FeatureCard {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  color: string
  delay?: string
}

// 统计卡片类型
export interface StatCard {
  icon: React.ComponentType<{ className?: string }>
  value: string
  label: string
  color: string
}