import { UserSettings, STORAGE_KEYS, TimerMode, ThemeType } from 'types'

// 本地存储工具类
export class LocalStorage {
  // 检查是否已有用户设置
  static hasUserSettings(): boolean {
    if (typeof window === 'undefined') return false
    try {
      const annualIncome = localStorage.getItem(STORAGE_KEYS.ANNUAL_INCOME)
      return !!annualIncome
    } catch {
      return false
    }
  }

  // 获取用户设置
  static getUserSettings(): UserSettings | null {
    if (typeof window === 'undefined') return null
    
    try {
      const annualIncome = localStorage.getItem(STORAGE_KEYS.ANNUAL_INCOME)
      const workHours = localStorage.getItem(STORAGE_KEYS.WORK_HOURS)
      const workDays = localStorage.getItem(STORAGE_KEYS.WORK_DAYS)
      const hourlyRate = localStorage.getItem(STORAGE_KEYS.HOURLY_RATE)
      const perSecondRate = localStorage.getItem(STORAGE_KEYS.PER_SECOND_RATE)
      const workPrimaryColor = localStorage.getItem(STORAGE_KEYS.WORK_PRIMARY_COLOR)
      const slackPrimaryColor = localStorage.getItem(STORAGE_KEYS.SLACK_PRIMARY_COLOR)
      const themeTypeRaw = localStorage.getItem(STORAGE_KEYS.THEME_TYPE) as ThemeType | null

      if (!annualIncome) return null

      const settings: UserSettings = {
        annualIncome: parseFloat(annualIncome),
        workHours: workHours ? parseFloat(workHours) : 8,
        workDays: workDays ? parseFloat(workDays) : 250,
        hourlyRate: hourlyRate ? parseFloat(hourlyRate) : 0,
        perSecondRate: perSecondRate ? parseFloat(perSecondRate) : 0,
        colors: {
          workPrimary: workPrimaryColor || '#15D1CE',
          slackPrimary: slackPrimaryColor || '#D8FA19',
        },
        theme: themeTypeRaw ?? undefined,
      }

      return settings
    } catch (error) {
      console.error('Error reading user settings from localStorage:', error)
      return null
    }
  }

  // 保存用户设置
  static saveUserSettings(settings: UserSettings): void {
    if (typeof window === 'undefined') return
    
    try {
      localStorage.setItem(STORAGE_KEYS.ANNUAL_INCOME, settings.annualIncome.toString())
      localStorage.setItem(STORAGE_KEYS.WORK_HOURS, settings.workHours.toString())
      localStorage.setItem(STORAGE_KEYS.WORK_DAYS, settings.workDays.toString())
      localStorage.setItem(STORAGE_KEYS.HOURLY_RATE, settings.hourlyRate.toString())
      localStorage.setItem(STORAGE_KEYS.PER_SECOND_RATE, settings.perSecondRate.toString())
      
      if (settings.colors) {
        localStorage.setItem(STORAGE_KEYS.WORK_PRIMARY_COLOR, settings.colors.workPrimary)
        localStorage.setItem(STORAGE_KEYS.SLACK_PRIMARY_COLOR, settings.colors.slackPrimary)
      }
      if (settings.theme) {
        localStorage.setItem(STORAGE_KEYS.THEME_TYPE, settings.theme)
      }
    } catch (error) {
      console.error('Error saving user settings to localStorage:', error)
    }
  }

  // 获取今日数据（旧：不区分模式）
  static getTodayData(): { elapsedTime: number; totalEarnings: number } {
    if (typeof window === 'undefined') return { elapsedTime: 0, totalEarnings: 0 }

    try {
      const today = new Date().toDateString()
      const elapsed = localStorage.getItem(`${STORAGE_KEYS.ELAPSED_TIME}_${today}`)
      const total = localStorage.getItem(`${STORAGE_KEYS.TOTAL_EARNINGS}_${today}`)
      return {
        elapsedTime: elapsed ? parseInt(elapsed) : 0,
        totalEarnings: total ? parseFloat(total) : 0
      }
    } catch (error) {
      console.error('Error reading today data from localStorage:', error)
      return { elapsedTime: 0, totalEarnings: 0 }
    }
  }

  // 保存今日数据（旧：不区分模式）
  static saveTodayData(elapsedTime: number, totalEarnings: number): void {
    if (typeof window === 'undefined') return

    try {
      const today = new Date().toDateString()
      localStorage.setItem(`${STORAGE_KEYS.ELAPSED_TIME}_${today}`, elapsedTime.toString())
      localStorage.setItem(`${STORAGE_KEYS.TOTAL_EARNINGS}_${today}`, totalEarnings.toString())
    } catch (error) {
      console.error('Error saving today data to localStorage:', error)
    }
  }

  // 清除今日数据（旧：不区分模式）
  static clearTodayData(): void {
    if (typeof window === 'undefined') return
    
    try {
      const today = new Date().toDateString()
      localStorage.removeItem(`${STORAGE_KEYS.ELAPSED_TIME}_${today}`)
      localStorage.removeItem(`${STORAGE_KEYS.TOTAL_EARNINGS}_${today}`)
    } catch (error) {
      console.error('Error clearing today data from localStorage:', error)
    }
  }

  // --- 新增：按模式分别获取/保存/清除今日数据 ---
  static getTodayDataByMode(mode: TimerMode): { elapsedTime: number; totalEarnings: number } {
    if (typeof window === 'undefined') return { elapsedTime: 0, totalEarnings: 0 }
    try {
      const today = new Date().toDateString()
      const elapsed = localStorage.getItem(`${STORAGE_KEYS.ELAPSED_TIME}_${mode}_${today}`)
      const total = localStorage.getItem(`${STORAGE_KEYS.TOTAL_EARNINGS}_${mode}_${today}`)
      return {
        elapsedTime: elapsed ? parseInt(elapsed) : 0,
        totalEarnings: total ? parseFloat(total) : 0
      }
    } catch (error) {
      console.error('Error reading mode-specific today data from localStorage:', error)
      return { elapsedTime: 0, totalEarnings: 0 }
    }
  }

  static saveTodayDataByMode(mode: TimerMode, elapsedTime: number, totalEarnings: number): void {
    if (typeof window === 'undefined') return
    try {
      const today = new Date().toDateString()
      localStorage.setItem(`${STORAGE_KEYS.ELAPSED_TIME}_${mode}_${today}`, elapsedTime.toString())
      localStorage.setItem(`${STORAGE_KEYS.TOTAL_EARNINGS}_${mode}_${today}`, totalEarnings.toString())
    } catch (error) {
      console.error('Error saving mode-specific today data to localStorage:', error)
    }
  }

  static clearTodayDataByMode(mode: TimerMode): void {
    if (typeof window === 'undefined') return
    try {
      const today = new Date().toDateString()
      localStorage.removeItem(`${STORAGE_KEYS.ELAPSED_TIME}_${mode}_${today}`)
      localStorage.removeItem(`${STORAGE_KEYS.TOTAL_EARNINGS}_${mode}_${today}`)
    } catch (error) {
      console.error('Error clearing mode-specific today data from localStorage:', error)
    }
  }
}

// 计算工具函数
export const calculateRates = (annualIncome: number, workHours: number, workDays: number) => {
  const hourlyRate = annualIncome / (workHours * workDays)
  const perSecondRate = hourlyRate / 3600
  
  return {
    hourlyRate: parseFloat(hourlyRate.toFixed(2)),
    perSecondRate: parseFloat(perSecondRate.toFixed(6)),
  }
}

// 格式化时间
export const formatTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// 格式化货币
export const formatCurrency = (amount: number): string => {
  return `¥${amount.toFixed(2)}`
}