'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Play, Pause, Square, Settings, Home, DollarSign, Clock, TrendingUp, Briefcase, Coffee } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { LocalStorage } from 'lib/storage'
import { UserSettings, TimerState, TimerMode } from 'types'

// 颜色工具函数（提前定义，避免 TDZ）
const shadeHexColor = (hex: string, percent: number) => {
  const normalized = hex.replace('#', '')
  const num = parseInt(normalized, 16)
  const amt = Math.round(2.55 * percent)
  const r = (num >> 16) + amt
  const g = ((num >> 8) & 0x00ff) + amt
  const b = (num & 0x0000ff) + amt
  return '#' + (
    0x1000000 +
    (r < 255 ? (r < 1 ? 0 : r) : 255) * 0x10000 +
    (g < 255 ? (g < 1 ? 0 : g) : 255) * 0x100 +
    (b < 255 ? (b < 1 ? 0 : b) : 255)
  ).toString(16).slice(1)
}

const hexToRgba = (hex: string, alpha: number) => {
  const normalized = hex.replace('#', '')
  const r = parseInt(normalized.slice(0, 2), 16)
  const g = parseInt(normalized.slice(2, 4), 16)
  const b = parseInt(normalized.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function TimerClient() {
  const [settings, setSettings] = useState<UserSettings | null>(null)
  const [timerState, setTimerState] = useState<TimerState>({
    isRunning: false,
    elapsedTime: 0,
    totalEarnings: 0,
    startTime: undefined,
    mode: 'work'
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const router = useRouter()

  // 加载设置和今日数据
  useEffect(() => {
    try {
      const userSettings = LocalStorage.getUserSettings()
      if (!userSettings) {
        setError('请先设置年收入目标')
        setIsLoading(false)
        return
      }

      setSettings(userSettings)
      
      // 加载保存的模式
      const savedMode = (localStorage.getItem('timerMode') as TimerMode) || 'work'
      // 按模式加载今日数据
      const todayData = LocalStorage.getTodayDataByMode(savedMode)
      setTimerState(prev => ({
        ...prev,
        elapsedTime: todayData.elapsedTime,
        totalEarnings: todayData.totalEarnings,
        mode: savedMode
      }))
      
      setIsLoading(false)
    } catch (err) {
      console.error('加载数据失败:', err)
      setError('加载数据失败，请刷新页面重试')
      setIsLoading(false)
    }
  }, [])

  // 计时器逻辑
  const updateTimer = useCallback(() => {
    if (!settings) return

    setTimerState(prev => {
      const newElapsedTime = prev.elapsedTime + 1
      const newEarnings = newElapsedTime * settings.perSecondRate
      
      // 保存到本地存储（按模式）
      try {
        LocalStorage.saveTodayDataByMode(prev.mode, newElapsedTime, newEarnings)
      } catch (err) {
        console.error('保存数据失败:', err)
      }

      return {
        ...prev,
        elapsedTime: newElapsedTime,
        totalEarnings: newEarnings
      }
    })
  }, [settings])

  useEffect(() => {
    if (timerState.isRunning && settings) {
      intervalRef.current = setInterval(updateTimer, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [timerState.isRunning, settings, updateTimer])

  const handleStart = () => {
    setTimerState(prev => ({
      ...prev,
      isRunning: true,
      startTime: prev.startTime || Date.now()
    }))
  }

  const handlePause = () => {
    setTimerState(prev => ({
      ...prev,
      isRunning: false
    }))
  }

  const handleReset = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }

    setTimerState(prev => ({
      isRunning: false,
      elapsedTime: 0,
      totalEarnings: 0,
      startTime: undefined,
      mode: prev.mode
    }))
    // 清除当前模式的今日数据
    try {
      LocalStorage.clearTodayDataByMode(timerState.mode)
    } catch (err) {
      console.error('清除数据失败:', err)
    }
  }

  const handleModeToggle = () => {
    const newMode: TimerMode = timerState.mode === 'work' ? 'slack' : 'work'
    const newData = LocalStorage.getTodayDataByMode(newMode)
    setTimerState(prev => ({
      ...prev,
      mode: newMode,
      isRunning: false,
      startTime: undefined,
      elapsedTime: newData.elapsedTime,
      totalEarnings: newData.totalEarnings
    }))
    // 保存模式到本地存储
    try {
      localStorage.setItem('timerMode', newMode)
    } catch (err) {
      console.error('保存模式失败:', err)
    }
  }


  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)
  }

  // 加载状态
  if (isLoading) {
    return (
      <div className="min-h-screen cream-gradient flex items-center justify-center">
        <div className="glass-effect rounded-3xl p-12 card-shadow text-center max-w-md">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">加载中...</h2>
          <p className="text-gray-600">正在加载您的设置和数据...</p>
        </div>
      </div>
    )
  }

  // 错误状态
  if (error) {
    return (
      <div className="min-h-screen cream-gradient flex items-center justify-center">
        <div className="glass-effect rounded-3xl p-12 card-shadow text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Settings className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">设置缺失</h2>
          <p className="text-gray-600 mb-8">{error}</p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/setup"
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-2xl font-semibold hover:bg-blue-700 transition-colors"
            >
              去设置
            </Link>
            <Link
              href="/"
              className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-2xl font-semibold hover:border-gray-400 transition-colors"
            >
              返回首页
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!settings) return null

  // 获取当前主题配置
  const primaryColor =
  timerState.mode === 'work'
    ? (settings.colors?.workPrimary ?? '#15D1CE')
    : (settings.colors?.slackPrimary ?? '#D8FA19')
const hoverColor = shadeHexColor(primaryColor, 12)
const accentColor = primaryColor
const iconBgColor = hexToRgba(primaryColor, 0.12)

  // 根据模式定义文案和图标
  const modeConfig = {
    work: {
      title: '工作计时器',
      subtitle: '每一秒都在创造价值，积攒财富！',
      earningsLabel: '今日累计收入',
      timeLabel: '已工作时间',
      icon: Briefcase,
      statusText: '努力工作中...'
    },
    slack: {
      title: '摸鱼计时器',
      subtitle: '时间就是金钱，每一秒都在消耗成本！',
      earningsLabel: '今日累计消耗',
      timeLabel: '已摸鱼时间',
      icon: Coffee,
      statusText: '正在摸鱼中...'
    }
  }

  const currentMode = modeConfig[timerState.mode]
  const ModeIcon = currentMode.icon

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      <div className="min-h-screen flex flex-col items-center justify-center p-8">
        <div className="max-w-4xl mx-auto w-full">
          {/* Header */}
          <div className="text-center mb-8 animate-fade-in">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">{currentMode.title}</h1>
            <p className="text-lg text-gray-600">
              {currentMode.subtitle}
            </p>
          </div>


          {/* 模式切换按钮 */}
          <div className="flex justify-center mb-8 animate-scale-in">
            <div className="glass-effect rounded-2xl p-2 card-shadow">
              <div className="flex bg-gray-100 rounded-xl p-1">
                <button
                  onClick={handleModeToggle}
                  className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                    timerState.mode === 'work'
                      ? 'text-white shadow-lg'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                  style={{
                    backgroundColor: timerState.mode === 'work' ? primaryColor : 'transparent'
                  }}
                >
                  <Briefcase className="w-5 h-5" />
                  工作模式
                </button>
                <button
                  onClick={handleModeToggle}
                  className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                    timerState.mode === 'slack'
                      ? 'text-white shadow-lg'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                  style={{
                    backgroundColor: timerState.mode === 'slack' ? primaryColor : 'transparent'
                  }}
                >
                  <Coffee className="w-5 h-5" />
                  摸鱼模式
                </button>
              </div>
            </div>
          </div>

          {/* 主计时器 */}
          <div className="glass-effect rounded-3xl p-12 card-shadow text-center mb-8 animate-scale-in">
            <div className="mb-8">
              <div 
                className="text-7xl font-mono font-bold mb-4 tracking-wider"
                style={{ color: primaryColor }}
              >
                {formatTime(timerState.elapsedTime)}
              </div>
              <p className="text-xl text-gray-600">{currentMode.timeLabel}</p>
            </div>

            {/* 控制按钮 */}
            <div className="flex justify-center gap-6 mb-8">
              {!timerState.isRunning ? (
                <button
                  onClick={handleStart}
                  className="flex items-center gap-3 px-8 py-4 text-white rounded-2xl font-semibold text-lg button-shadow transition-all duration-200 hover:scale-105"
                  style={{ 
                    backgroundColor: primaryColor
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = hoverColor
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = primaryColor
                  }}
                >
                  <Play className="w-6 h-6" />
                  开始{timerState.mode === 'work' ? '工作' : '摸鱼'}
                </button>
              ) : (
                <button
                  onClick={handlePause}
                  className="flex items-center gap-3 px-8 py-4 bg-yellow-600 text-white rounded-2xl font-semibold text-lg button-shadow hover:bg-yellow-700 transition-all duration-200 hover:scale-105"
                >
                  <Pause className="w-6 h-6" />
                  暂停
                </button>
              )}
              
              <button
                onClick={handleReset}
                className="flex items-center gap-3 px-8 py-4 bg-gray-600 text-white rounded-2xl font-semibold text-lg button-shadow hover:bg-gray-700 transition-all duration-200 hover:scale-105"
              >
                <Square className="w-6 h-6" />
                重置
              </button>
            </div>

            {/* 状态指示器 */}
            <div className="flex items-center justify-center gap-2 text-lg">
              <div 
                className={`w-3 h-3 rounded-full ${timerState.isRunning ? 'animate-pulse' : ''}`}
                style={{
                  backgroundColor: timerState.isRunning ? primaryColor : '#9ca3af'
                }}
              ></div>
              <span className="text-gray-600">
                {timerState.isRunning 
                  ? currentMode.statusText
                  : '已暂停'
                }
              </span>
            </div>
          </div>

          {/* 收入统计 */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="glass-effect rounded-2xl p-6 card-shadow text-center animate-scale-in" style={{animationDelay: '0.1s'}}>
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4"
                style={{ backgroundColor: iconBgColor }}
              >
                <DollarSign 
                  className="w-6 h-6"
                  style={{ color: accentColor }}
                />
              </div>
              <div 
                className="text-2xl font-bold mb-1"
                style={{ color: accentColor }}
              >
                {timerState.mode === 'work' 
                  ? `+${formatCurrency(timerState.totalEarnings)}`
                  : `-${formatCurrency(timerState.totalEarnings)}`
                }
              </div>
              <p className="text-gray-600 text-sm">{currentMode.earningsLabel}</p>
            </div>

            <div className="glass-effect rounded-2xl p-6 card-shadow text-center animate-scale-in" style={{animationDelay: '0.2s'}}>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Clock className="w-6 h-6 text-green-600" />
              </div>
              <div className="text-2xl font-bold text-green-600 mb-1">
                {formatCurrency(settings.hourlyRate)}
              </div>
              <p className="text-gray-600 text-sm">每小时价值</p>
            </div>

            <div className="glass-effect rounded-2xl p-6 card-shadow text-center animate-scale-in" style={{animationDelay: '0.3s'}}>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <div className="text-2xl font-bold text-purple-600 mb-1">
                ¥{settings.perSecondRate.toFixed(6)}
              </div>
              <p className="text-gray-600 text-sm">每秒价值</p>
            </div>
          </div>

          {/* 导航按钮 */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/setup"
              className="flex items-center justify-center gap-2 px-6 py-3 bg-transparent border-2 border-gray-300 text-gray-700 rounded-2xl font-semibold hover:border-gray-400 hover:bg-gray-50 transition-all duration-200"
            >
              <Settings className="w-5 h-5" />
              修改设置
            </Link>
            <Link
              href="/"
              className="flex items-center justify-center gap-2 px-6 py-3 bg-transparent border-2 border-gray-300 text-gray-700 rounded-2xl font-semibold hover:border-gray-400 hover:bg-gray-50 transition-all duration-200"
            >
              <Home className="w-5 h-5" />
              返回首页
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}


// 重复的颜色工具函数已上移，移除底部重复定义