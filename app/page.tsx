import { Clock, DollarSign, Target, TrendingUp } from 'lucide-react'
import { FeatureCard } from 'components/shared/FeatureCard'
import { HomeClient } from 'components/home/HomeClient'
import { FeatureCard as FeatureCardType } from 'types'

// 服务器组件 - 静态内容
export default function HomePage() {
  // 功能特色数据 - 在服务器端定义
  const features: FeatureCardType[] = [
    {
      icon: Clock,
      title: '实时计时',
      description: '精确到秒的时间追踪，实时显示收入累计',
      color: 'bg-blue-100 text-blue-600',
      delay: '0s'
    },
    {
      icon: DollarSign,
      title: '价值计算',
      description: '基于年收入目标自动计算每秒价值',
      color: 'bg-green-100 text-green-600',
      delay: '0.1s'
    },
    {
      icon: Target,
      title: '目标设定',
      description: '设置个人收入目标，激励自己更高效',
      color: 'bg-purple-100 text-purple-600',
      delay: '0.2s'
    },
    {
      icon: TrendingUp,
      title: '数据统计',
      description: '查看日、周、月收入统计和历史记录',
      color: 'bg-orange-100 text-orange-600',
      delay: '0.3s'
    }
  ]

  return (
    <HomeClient>
      {/* Hero Section */}
      <div className="space-y-6 animate-fade-in">
        <h1 className="text-6xl font-bold text-gray-900 text-shadow-soft">
          ValueMyTime
        </h1>
        <p className="text-2xl text-gray-700 max-w-2xl mx-auto leading-relaxed">
          量化你的时间价值，让每一秒都有意义
        </p>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          通过实时计算和显示你的时间收入价值，帮助你更好地珍惜时间，提高效率
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-16">
        {features.map((feature, index) => (
          <FeatureCard
            key={index}
            {...feature}
            className="animate-scale-in"
          />
        ))}
      </div>
    </HomeClient>
  )
}