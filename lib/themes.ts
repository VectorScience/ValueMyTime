import { ThemeConfig, ThemeType } from 'types'

// 经典主题配色（原有配色）
const classicTheme: ThemeConfig = {
  name: 'classic',
  displayName: '经典版',
  work: {
    primary: '#16a34a', // green-600
    background: '#f0fdf4', // green-50
    text: '#16a34a', // green-600
    button: '#16a34a', // green-600
    buttonHover: '#15803d', // green-700
    accent: '#16a34a', // green-600
    icon: '#16a34a' // green-600
  },
  slack: {
    primary: '#dc2626', // red-600
    background: '#fef2f2', // red-50
    text: '#dc2626', // red-600
    button: '#dc2626', // red-600
    buttonHover: '#b91c1c', // red-700
    accent: '#dc2626', // red-600
    icon: '#dc2626' // red-600
  }
}

// 现代主题配色（新配色）
const modernTheme: ThemeConfig = {
  name: 'modern',
  displayName: '现代版',
  work: {
    primary: '#15D1CE', // 青色
    background: '#f0fdfc', // 青色背景
    text: '#15D1CE', // 青色文字
    button: '#15D1CE', // 青色按钮
    buttonHover: '#0891b2', // 青色悬停
    accent: '#15D1CE', // 青色强调
    icon: '#15D1CE' // 青色图标
  },
  slack: {
    primary: '#D8FA19', // 黄色
    background: '#fefce8', // 黄色背景
    text: '#a16207', // 黄色文字（深一点保证可读性）
    button: '#D8FA19', // 黄色按钮
    buttonHover: '#ca8a04', // 黄色悬停
    accent: '#D8FA19', // 黄色强调
    icon: '#a16207' // 黄色图标
  }
}

// 主题映射
export const themes: Record<ThemeType, ThemeConfig> = {
  classic: classicTheme,
  modern: modernTheme
}

// 获取主题配置
export const getTheme = (themeType: ThemeType): ThemeConfig => {
  return themes[themeType]
}

// 获取所有主题
export const getAllThemes = (): ThemeConfig[] => {
  return Object.values(themes)
}

// 默认主题
export const DEFAULT_THEME: ThemeType = 'modern'