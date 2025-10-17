import { FeatureCard as FeatureCardType } from 'types'

interface FeatureCardProps extends FeatureCardType {
  className?: string
}

export function FeatureCard({ 
  icon: Icon, 
  title, 
  description, 
  color, 
  delay,
  className = '' 
}: FeatureCardProps) {
  return (
    <div 
      className={`glass-effect rounded-2xl p-6 card-shadow transition-all duration-300 hover:scale-105 ${className}`}
      style={{ animationDelay: delay }}
    >
      <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center mb-4 mx-auto`}>
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 text-sm">{description}</p>
    </div>
  )
}