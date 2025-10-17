export default function TimerLoading() {
  return (
    <div className="min-h-screen cream-gradient flex items-center justify-center">
      <div className="glass-effect rounded-3xl p-12 card-shadow text-center max-w-md mx-auto">
        <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">启动计时器</h2>
        <p className="text-gray-600">正在准备您的时间价值计算器...</p>
      </div>
    </div>
  )
}