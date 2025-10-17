'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { DollarSign, Target, ArrowRight, Home, Clock, Calendar } from 'lucide-react'
import Link from 'next/link'
import { LocalStorage } from 'lib/storage'
import { UserSettings, ThemeType } from 'types'
import { getAllThemes, getTheme, DEFAULT_THEME } from 'lib/themes'

// Helper: format number with thousand separators (e.g., 1000000 -> 1,000,000)
const formatWithSeparators = (value: number | string): string => {
  const num = typeof value === 'number' ? value : Number(String(value).replace(/[^\d]/g, ''))
  if (!Number.isFinite(num)) return ''
  return new Intl.NumberFormat('zh-CN').format(num)
}

// Helper: remove formatting and get numeric value from formatted string
const parseFormattedNumber = (value: string): number => {
  const sanitized = value.replace(/[^\d]/g, '')
  return sanitized ? Number(sanitized) : 0
}

export function SetupClient() {
  const [settings, setSettings] = useState<UserSettings>({
    annualIncome: 0,
    workHours: 8,
    workDays: 250,
    hourlyRate: 0,
    perSecondRate: 0
  })
  const [formData, setFormData] = useState({
    annualIncome: '',
    workHours: '8',
    workDays: '250',
    workPrimary: '#15D1CE',
    slackPrimary: '#D8FA19'
  })
  const [selectedTheme, setSelectedTheme] = useState<ThemeType>(DEFAULT_THEME)
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const router = useRouter()

  useEffect(() => {
    // 加载已保存的设置
    const savedSettings = LocalStorage.getUserSettings()
    if (savedSettings) {
      setSettings(savedSettings)
      const savedTheme = savedSettings.theme ?? DEFAULT_THEME
      const themeCfg = getTheme(savedTheme)
      setSelectedTheme(savedTheme)
      setFormData({
        annualIncome: formatWithSeparators(savedSettings.annualIncome),
        workHours: savedSettings.workHours.toString(),
        workDays: savedSettings.workDays.toString(),
        workPrimary: themeCfg.work.primary,
        slackPrimary: themeCfg.slack.primary
      })
    }
  }, [])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    const income = parseFormattedNumber(formData.annualIncome)
    const hours = parseFloat(formData.workHours)
    const days = parseFloat(formData.workDays)

    if (!formData.annualIncome || income <= 0) {
      newErrors.annualIncome = '请输入有效的年收入金额'
    } else if (income > 10000000) {
      newErrors.annualIncome = '年收入不能超过1000万'
    }

    if (!formData.workHours || hours <= 0 || hours > 24) {
      newErrors.workHours = '每日工作时间应在1-24小时之间'
    }

    if (!formData.workDays || days <= 0 || days > 365) {
      newErrors.workDays = '年工作天数应在1-365天之间'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const calculateRates = (income: number, hours: number, days: number) => {
    const hourlyRate = income / (hours * days)
    const perSecondRate = hourlyRate / 3600
    return { hourlyRate, perSecondRate }
  }

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    if (field === 'annualIncome') {
      // 格式化为千分位显示，但内部计算用纯数字
      const formatted = formatWithSeparators(value)
      setFormData(prev => ({ ...prev, annualIncome: formatted }))

      // 清除对应字段的错误
      if (errors.annualIncome) {
        setErrors(prev => ({ ...prev, annualIncome: '' }))
      }

      const income = parseFormattedNumber(formatted)
      const hours = parseFloat(formData.workHours)
      const days = parseFloat(formData.workDays)
      
      if (income > 0 && hours > 0 && days > 0) {
        const { hourlyRate, perSecondRate } = calculateRates(income, hours, days)
        setSettings(prev => ({ ...prev, hourlyRate, perSecondRate }))
      }
      return
    }

    // 其他字段按原逻辑
    setFormData(prev => ({ ...prev, [field]: value }))
    
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }

    const income = parseFormattedNumber(formData.annualIncome)
    const hours = field === 'workHours' ? parseFloat(value) : parseFloat(formData.workHours)
    const days = field === 'workDays' ? parseFloat(value) : parseFloat(formData.workDays)

    if (income > 0 && hours > 0 && days > 0) {
      const { hourlyRate, perSecondRate } = calculateRates(income, hours, days)
      setSettings(prev => ({ ...prev, hourlyRate, perSecondRate }))
    }
  }

  const handleColorChange = (field: 'workPrimary' | 'slackPrimary', value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    if (!validateForm()) return

    setIsLoading(true)
    
    try {
      const income = parseFormattedNumber(formData.annualIncome)
      const hours = parseFloat(formData.workHours)
      const days = parseFloat(formData.workDays)
      
      const { hourlyRate, perSecondRate } = calculateRates(income, hours, days)
      
      const chosenTheme = getTheme(selectedTheme)
      const newSettings: UserSettings = {
        annualIncome: income,
        workHours: hours,
        workDays: days,
        hourlyRate,
        perSecondRate,
        theme: selectedTheme,
        colors: {
          workPrimary: chosenTheme.work.primary,
          slackPrimary: chosenTheme.slack.primary
        }
      }

      LocalStorage.saveUserSettings(newSettings)
      
      // 模拟保存延迟
      await new Promise(resolve => setTimeout(resolve, 800))
      
      router.push('/timer')
    } catch (error) {
      console.error('保存设置失败:', error)
      alert('保存失败，请重试')
    } finally {
      setIsLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)
  }

  return (
    <div className="min-h-screen cream-gradient">
      <div className="min-h-screen flex flex-col items-center justify-center p-8">
        <div className="max-w-2xl mx-auto w-full">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-in">
            <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Target className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">设置你的收入目标</h1>
            <p className="text-lg text-gray-600">
              告诉我们你的年收入目标，我们将帮你计算时间的价值
            </p>
          </div>

          {/* Form */}
          <div className="glass-effect rounded-3xl p-8 card-shadow space-y-8 animate-scale-in">
            {/* 年收入输入 */}
            <div className="space-y-3">
              <label className="block text-lg font-semibold text-gray-900">
                年收入目标 (人民币)
              </label>
              <div className="relative">
                <DollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={formData.annualIncome}
                  onChange={(e) => handleInputChange('annualIncome', e.target.value)}
                  placeholder="例如: 1,000,000"
                  className={`w-full pl-12 pr-4 py-4 text-xl border-2 rounded-2xl focus:outline-none transition-colors ${
                    errors.annualIncome 
                      ? 'border-red-300 focus:border-red-500' 
                      : 'border-gray-200 focus:border-blue-500'
                  }`}
                />
              </div>
              {errors.annualIncome && (
                <p className="text-sm text-red-500">{errors.annualIncome}</p>
              )}
              <p className="text-sm text-gray-500">
                输入你希望达到的年收入金额（自动显示千分位分隔符）
              </p>
            </div>

            {/* 工作时间设置 */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="block text-lg font-semibold text-gray-900">
                  每日工作时间
                </label>
                <div className="relative">
                  <Clock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="number"
                    value={formData.workHours}
                    onChange={(e) => handleInputChange('workHours', e.target.value)}
                    placeholder="8"
                    min="1"
                    max="24"
                    className={`w-full pl-12 pr-4 py-4 text-xl border-2 rounded-2xl focus:outline-none transition-colors ${
                      errors.workHours 
                        ? 'border-red-300 focus:border-red-500' 
                        : 'border-gray-200 focus:border-blue-500'
                    }`}
                  />
                </div>
                {errors.workHours && (
                  <p className="text-sm text-red-500">{errors.workHours}</p>
                )}
                <p className="text-sm text-gray-500">小时/天</p>
              </div>

              <div className="space-y-3">
                <label className="block text-lg font-semibold text-gray-900">
                  年工作天数
                </label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="number"
                    value={formData.workDays}
                    onChange={(e) => handleInputChange('workDays', e.target.value)}
                    placeholder="250"
                    min="1"
                    max="365"
                    className={`w-full pl-12 pr-4 py-4 text-xl border-2 rounded-2xl focus:outline-none transition-colors ${
                      errors.workDays 
                        ? 'border-red-300 focus:border-red-500' 
                        : 'border-gray-200 focus:border-blue-500'
                    }`}
                  />
                </div>
                {errors.workDays && (
                  <p className="text-sm text-red-500">{errors.workDays}</p>
                )}
                <p className="text-sm text-gray-500">天/年</p>
              </div>
            </div>

            {/* 实时预览 */}
            {settings.hourlyRate > 0 && (
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 border border-blue-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">实时预览</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-1">每小时价值</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {formatCurrency(settings.hourlyRate)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-1">每秒价值</p>
                    <p className="text-2xl font-bold text-purple-600">¥{settings.perSecondRate.toFixed(6)}</p>
                  </div>
                </div>
              </div>
            )}

            {/* 配色设置 */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-gray-900">配色设置</h3>
              <p className="text-sm text-gray-600">选择一套预设配色（工作/摸鱼分别配色）</p>
              <div className="grid md:grid-cols-2 gap-6">
                {getAllThemes().map((theme) => (
                  <button
                    key={theme.name}
                    type="button"
                    onClick={() => {
                      setSelectedTheme(theme.name as ThemeType)
                      setFormData(prev => ({
                        ...prev,
                        workPrimary: theme.work.primary,
                        slackPrimary: theme.slack.primary
                      }))
                    }}
                    className={`text-left border-2 rounded-2xl p-4 transition-all ${selectedTheme === theme.name ? 'border-blue-600' : 'border-gray-200 hover:border-gray-300'}`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-semibold text-gray-900">{theme.displayName}</span>
                      <span className="text-sm text-gray-500">{theme.name}</span>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">工作</span>
                        <div className="w-6 h-6 rounded-full" style={{ backgroundColor: theme.work.primary }}></div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">摸鱼</span>
                        <div className="w-6 h-6 rounded-full" style={{ backgroundColor: theme.slack.primary }}></div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={handleSave}
                disabled={isLoading}
                className="flex-1 flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-2xl font-semibold text-lg button-shadow hover:bg-blue-700 transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    保存中...
                  </>
                ) : (
                  <>
                    保存设置
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
              
              <Link 
                href="/"
                className="flex items-center justify-center gap-2 px-8 py-4 bg-transparent border-2 border-gray-300 text-gray-700 rounded-2xl font-semibold text-lg hover:border-gray-400 hover:bg-gray-50 transition-all duration-200"
              >
                <Home className="w-5 h-5" />
                返回首页
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}