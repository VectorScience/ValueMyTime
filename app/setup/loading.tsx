export default function SetupLoading() {
  return (
    <div className="min-h-screen cream-gradient flex items-center justify-center">
      <div className="glass-effect rounded-3xl p-12 card-shadow text-center max-w-md mx-auto">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">准备设置页面</h2>
        <p className="text-gray-600">正在加载收入目标设置...</p>
      </div>
    </div>
  )
}