'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { LocalStorage } from 'lib/storage'

interface HomeClientProps {
  children: React.ReactNode
}

export function HomeClient({ children }: HomeClientProps) {
  const [hasAnnualIncome, setHasAnnualIncome] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // 检查是否已设置年收入
    const hasSettings = LocalStorage.hasUserSettings()
    setHasAnnualIncome(hasSettings)
    setIsLoading(false)
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen cream-gradient flex items-center justify-center">
        <div className="glass-effect rounded-3xl p-12 card-shadow text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">加载中...</h2>
          <p className="text-gray-600">正在检查您的设置...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen cream-gradient">
      <div className="min-h-screen flex flex-col items-center justify-center p-8">
        <div className="max-w-4xl mx-auto text-center space-y-12">
          {children}
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-12">
            {hasAnnualIncome ? (
              <Link 
                href="/timer"
                className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-semibold text-lg button-shadow hover:bg-blue-700 transition-all duration-200 hover:scale-105"
              >
                开始计时
              </Link>
            ) : (
              <Link 
                href="/setup"
                className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-semibold text-lg button-shadow hover:bg-blue-700 transition-all duration-200 hover:scale-105"
              >
                设置年收入
              </Link>
            )}
            <Link 
              href="/setup"
              className="px-8 py-4 bg-transparent border-2 border-gray-300 text-gray-700 rounded-2xl font-semibold text-lg hover:border-gray-400 hover:bg-gray-50 transition-all duration-200"
            >
              修改设置
            </Link>
          </div>

          {/* Footer */}
          <div className="mt-16 text-gray-500 text-sm">
            <p>让时间变得有价值，让每一刻都值得珍惜</p>
          </div>
        </div>
      </div>
    </div>
  )
}