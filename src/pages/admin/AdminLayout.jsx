import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAdminAuth } from '../../contexts/AdminAuthContext'
import { useEffect } from 'react'

const navItems = [
  { to: '/admin', icon: 'dashboard', label: '仪表盘', end: true },
  { to: '/admin/pets', icon: 'pets', label: '宠物管理' },
  { to: '/admin/applications', icon: 'assignment', label: '申请管理' },
  { to: '/admin/users', icon: 'group', label: '用户管理' },
]

export default function AdminLayout() {
  const { adminUser: admin, adminSignOut, adminLoading: loading } = useAdminAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && !admin) {
      navigate('/admin/login', { replace: true })
    }
  }, [admin, loading, navigate])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    )
  }

  if (!admin) return null

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className="w-60 bg-slate-900 text-white flex flex-col shrink-0">
        <div className="px-6 py-6 border-b border-slate-700">
          <h1 className="text-lg font-bold tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            管理后台
          </h1>
          <p className="text-xs text-slate-400 mt-1" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            {admin.email}
          </p>
        </div>
        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              <span className="material-symbols-outlined text-lg">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="px-3 py-4 border-t border-slate-700">
          <button
            onClick={async () => { await adminSignOut(); navigate('/admin/login') }}
            className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-slate-800 hover:text-white w-full transition-colors"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            <span className="material-symbols-outlined text-lg">logout</span>
            退出登录
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
