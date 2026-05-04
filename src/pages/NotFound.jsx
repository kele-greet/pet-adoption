import { useLocation, useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import BottomNav from '../components/BottomNav'

export default function NotFound() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-surface pb-[100px]">
      <Header />
      <main className="pt-[80px] px-margin-side max-w-2xl mx-auto">
        <section className="flex flex-col items-center justify-center py-20">
          <div className="text-8xl font-extrabold text-primary-fixed-dim mb-4" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>404</div>
          <h1 className="font-['Plus_Jakarta_Sans'] text-[24px] font-semibold text-on-surface mb-3">页面未找到</h1>
          <p className="font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface-variant mb-8 text-center max-w-xs">
            {location.pathname} 不存在，请检查链接是否正确。
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => navigate(-1)}
              className="h-[48px] px-6 rounded-full border border-outline text-on-surface font-['Plus_Jakarta_Sans'] text-[15px] font-semibold hover:bg-surface-container-low active:scale-[0.98] transition-all"
            >
              返回上一页
            </button>
            <button
              onClick={() => navigate('/')}
              className="h-[48px] px-6 rounded-full bg-primary-container text-on-primary-container font-['Plus_Jakarta_Sans'] text-[15px] font-semibold hover:opacity-90 active:scale-[0.98] transition-all"
            >
              返回首页
            </button>
          </div>
        </section>
      </main>
      <BottomNav />
    </div>
  )
}
