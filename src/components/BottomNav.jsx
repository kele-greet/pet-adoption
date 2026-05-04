import { Link, useLocation } from 'react-router-dom'

const navItems = [
  { path: '/', icon: 'home', label: '首页' },
  { path: '/about', icon: 'info', label: '关于' },
  { path: '/messages', icon: 'chat', label: '消息' },
  { path: '/profile', icon: 'person', label: '我的' },
]

export default function BottomNav() {
  const location = useLocation()

  return (
    <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 pt-3 bg-white/90 backdrop-blur-lg rounded-t-[32px] border-t border-orange-50 shadow-[0_-8px_30px_rgba(74,50,31,0.08)]">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path
        return (
          <Link
            key={item.path}
            to={item.path}
            className={`flex flex-col items-center justify-center px-3 py-1 text-[10px] font-medium hover:text-orange-400 active:scale-90 transition-all duration-200 ${
              isActive
                ? 'text-orange-600 bg-orange-50 rounded-2xl'
                : 'text-stone-400'
            }`}
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            <span
              className="material-symbols-outlined mb-1"
              style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
            >
              {item.icon}
            </span>
            <span>{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
