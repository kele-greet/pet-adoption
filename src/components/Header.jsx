import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Header({ onSearchClick }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
    setMenuOpen(false)
  }

  return (
    <>
      <header className="fixed w-full top-0 z-40 bg-surface/80 backdrop-blur-md border-b border-outline-variant/20 shadow-[0_4px_20px_rgba(74,50,31,0.04)] flex justify-between items-center px-5 py-3">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="text-primary hover:opacity-80 transition-opacity active:scale-95 transition-transform duration-200 flex items-center justify-center"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>
        <Link to="/" className="text-xl font-extrabold text-primary tracking-tight" onClick={() => setMenuOpen(false)}>
          Paws &amp; Home
        </Link>
        <div className="flex items-center gap-3">
          {onSearchClick && (
            <button
              onClick={onSearchClick}
              className="text-primary hover:opacity-80 transition-opacity active:scale-95 transition-transform duration-200 flex items-center justify-center"
            >
              <span className="material-symbols-outlined">search</span>
            </button>
          )}
          {user ? (
            <Link to="/profile" className="text-primary hover:opacity-80 transition-opacity active:scale-95 transition-transform duration-200 flex items-center justify-center">
              <span className="material-symbols-outlined">person</span>
            </Link>
          ) : (
            <Link to="/login" className="text-primary hover:opacity-80 transition-opacity active:scale-95 transition-transform duration-200 flex items-center justify-center">
              <span className="material-symbols-outlined">person</span>
            </Link>
          )}
        </div>
      </header>

      {menuOpen && (
        <>
          <div
            className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
          />
          <div className="fixed top-0 left-0 z-50 w-64 h-full bg-surface-container-lowest shadow-2xl rounded-r-[24px] flex flex-col py-8 px-6 gap-2 animate-[slideRight_0.2s_ease-out]">
            <div className="flex items-center justify-between mb-6">
              <span className="text-xl font-extrabold text-primary">Paws &amp; Home</span>
              <button onClick={() => setMenuOpen(false)} className="text-outline hover:text-on-surface">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            {[
              { to: '/', icon: 'home', label: '首页' },
              { to: '/about', icon: 'info', label: '关于我们' },
              { to: '/profile', icon: 'person', label: '个人中心' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-surface-container transition-colors text-on-surface font-['Plus_Jakarta_Sans'] text-[15px]"
              >
                <span className="material-symbols-outlined text-outline">{item.icon}</span>
                {item.label}
              </Link>
            ))}
            <div className="flex-1" />
            {user ? (
              <button
                onClick={handleSignOut}
                className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-error-container transition-colors text-error font-['Plus_Jakarta_Sans'] text-[15px] mt-4"
              >
                <span className="material-symbols-outlined">logout</span>
                退出登录
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary text-on-primary hover:opacity-90 transition-opacity font-['Plus_Jakarta_Sans'] text-[15px] text-center justify-center mt-4 rounded-full"
              >
                登录 / 注册
              </Link>
            )}
          </div>
        </>
      )}
    </>
  )
}
