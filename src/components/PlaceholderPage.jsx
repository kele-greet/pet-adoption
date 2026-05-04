import { Link } from 'react-router-dom'

export default function PlaceholderPage({ title, icon = 'construction', description = '该功能正在开发中，敬请期待...' }) {
  return (
    <div className="min-h-screen bg-surface">
      <main className="pt-20 px-margin-side max-w-md mx-auto">
        <div className="bg-surface-container-lowest rounded-3xl p-8 shadow-sm text-center">
          <div className="w-20 h-20 rounded-full bg-primary-container flex items-center justify-center mx-auto mb-6">
            <span className="material-symbols-outlined text-primary text-5xl">{icon}</span>
          </div>
          <h1 className="text-2xl font-bold text-on-surface mb-3" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{title}</h1>
          <p className="text-on-surface-variant mb-8" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{description}</p>
          <Link to="/" className="inline-flex items-center gap-2 bg-primary text-on-primary px-6 py-3 rounded-full font-semibold hover:opacity-90 transition-opacity" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            <span className="material-symbols-outlined">home</span>
            返回首页
          </Link>
        </div>
      </main>
    </div>
  )
}
