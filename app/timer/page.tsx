import { TimerClient } from 'components/timer/TimerClient'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: '时间计时器 - ValueMyTime',
  description: '实时计算你的时间价值，让每一秒都有意义',
}

// 服务器组件 - 提供静态内容和元数据
export default function TimerPage() {
  return <TimerClient />
}