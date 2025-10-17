import { SetupClient } from 'components/setup/SetupClient'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: '设置收入目标 - ValueMyTime',
  description: '设置你的年收入目标，计算时间的价值',
}

// 服务器组件 - 提供静态内容和元数据
export default function SetupPage() {
  return <SetupClient />
}