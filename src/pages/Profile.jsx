import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import Header from '../components/Header'
import BottomNav from '../components/BottomNav'
import SafeImage from '../components/SafeImage'

const STATUS_MAP = {
  pending: { label: '审核中', class: 'bg-secondary-container text-on-secondary-container' },
  approved: { label: '已通过', class: 'bg-primary-container text-on-primary-container' },
  rejected: { label: '已拒绝', class: 'bg-error-container text-on-error-container' },
}

export default function Profile() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [favoriteCount, setFavoriteCount] = useState(0)

  useEffect(() => {
    if (!user) return
    fetchApplications()
    fetchFavoriteCount()

    const channel = supabase
      .channel('profile-apps')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'adoption_applications', filter: `user_id=eq.${user.id}` },
        () => fetchApplications()
      )
      .subscribe()
    let favChannel
    if (user) {
      favChannel = supabase
        .channel('profile-favs')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'favorites', filter: `user_id=eq.${user.id}` },
          () => fetchFavoriteCount()
        )
        .subscribe()
    }

    return () => {
      supabase.removeChannel(channel)
      if (favChannel) supabase.removeChannel(favChannel)
    }
  }, [user])

  async function fetchFavoriteCount() {
    const { count, error } = await supabase
      .from('favorites')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
    if (error) {
      if (error.message?.includes('Could not find the table')) return
      console.error('获取收藏数失败:', error.message)
    }
    setFavoriteCount(count || 0)
  }

  async function fetchApplications() {
    setLoading(true)
    const { data, error } = await supabase
      .from('adoption_applications')
      .select('*, pets:pets(name, breed, image_url)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('获取申请列表失败:', error.message)
    } else {
      setApplications(data || [])
    }
    setLoading(false)
  }

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  const pendingCount = applications.filter((a) => a.status === 'pending').length
  const approvedCount = applications.filter((a) => a.status === 'approved').length

  return (
    <div className="min-h-screen bg-surface pb-[100px]">
      <Header />
      <main className="pt-[80px] px-margin-side max-w-2xl mx-auto">
        <section className="flex flex-col items-center justify-center pt-8 pb-4">
          <div className="relative">
            <div className="w-[100px] h-[100px] rounded-full bg-primary-container flex items-center justify-center border-4 border-surface-container-lowest shadow-[0_4px_20px_rgba(74,50,31,0.08)]">
              <span className="material-symbols-outlined text-on-primary-container text-5xl">person</span>
            </div>
          </div>
          <h1 className="font-['Plus_Jakarta_Sans'] text-[24px] font-semibold mt-4 text-on-surface">
            {user?.user_metadata?.username || user?.email || '爱心领养官'}
          </h1>
          <p className="font-['Plus_Jakarta_Sans'] text-[13px] font-semibold text-on-surface-variant mt-1">
            {user?.email}
          </p>
        </section>

        <section className="grid grid-cols-3 gap-inline-gap mt-section-padding">
          <div className="bg-surface-container-lowest rounded-2xl p-4 flex flex-col items-center justify-center shadow-[0_4px_20px_rgba(74,50,31,0.04)]">
            <span className="font-['Plus_Jakarta_Sans'] text-[20px] font-semibold text-on-surface">{favoriteCount}</span>
            <span className="font-['Plus_Jakarta_Sans'] text-[13px] font-semibold text-on-surface-variant mt-1">收藏</span>
          </div>
          <div className="bg-surface-container-lowest rounded-2xl p-4 flex flex-col items-center justify-center shadow-[0_4px_20px_rgba(74,50,31,0.04)]">
            <span className="font-['Plus_Jakarta_Sans'] text-[20px] font-semibold text-on-surface">{pendingCount}</span>
            <span className="font-['Plus_Jakarta_Sans'] text-[13px] font-semibold text-on-surface-variant mt-1">申请</span>
          </div>
          <div className="bg-surface-container-lowest rounded-2xl p-4 flex flex-col items-center justify-center shadow-[0_4px_20px_rgba(74,50,31,0.04)]">
            <span className="font-['Plus_Jakarta_Sans'] text-[20px] font-semibold text-on-surface">{approvedCount}</span>
            <span className="font-['Plus_Jakarta_Sans'] text-[13px] font-semibold text-on-surface-variant mt-1">通过</span>
          </div>
        </section>

        <section className="mt-section-padding bg-surface-container-lowest rounded-3xl shadow-[0_4px_20px_rgba(74,50,31,0.04)] overflow-hidden flex flex-col">
          <Link
            to="/profile/applications"
            className="flex items-center justify-between p-4 px-5 active:bg-surface-container-low transition-colors border-b border-surface-container-high"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center text-primary">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>assignment</span>
              </div>
              <span className="font-['Plus_Jakarta_Sans'] text-[17px] text-on-surface">我的申请</span>
            </div>
            <div className="flex items-center gap-2">
              {pendingCount > 0 && (
                <span className="bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded-full font-['Plus_Jakarta_Sans'] text-[11px] font-medium">
                  审核中
                </span>
              )}
              <span className="material-symbols-outlined text-outline">chevron_right</span>
            </div>
          </Link>

          <Link
            to="/favorites"
            className="flex items-center justify-between p-4 px-5 active:bg-surface-container-low transition-colors border-b border-surface-container-high"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant">
                <span className="material-symbols-outlined">favorite</span>
              </div>
              <span className="font-['Plus_Jakarta_Sans'] text-[17px] text-on-surface">我的收藏</span>
            </div>
            <span className="material-symbols-outlined text-outline">chevron_right</span>
          </Link>

          <Link
            to="/profile/pets"
            className="flex items-center justify-between p-4 px-5 active:bg-surface-container-low transition-colors border-b border-surface-container-high"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant">
                <span className="material-symbols-outlined">pets</span>
              </div>
              <span className="font-['Plus_Jakarta_Sans'] text-[17px] text-on-surface">宠物档案</span>
            </div>
            <span className="material-symbols-outlined text-outline">chevron_right</span>
          </Link>

          <Link
            to="/verify"
            className="flex items-center justify-between p-4 px-5 active:bg-surface-container-low transition-colors border-b border-surface-container-high"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant">
                <span className="material-symbols-outlined">badge</span>
              </div>
              <span className="font-['Plus_Jakarta_Sans'] text-[17px] text-on-surface">实名认证</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-error"></span>
              <span className="text-error font-['Plus_Jakarta_Sans'] text-[13px] font-semibold">去认证</span>
              <span className="material-symbols-outlined text-outline">chevron_right</span>
            </div>
          </Link>

          <Link
            to="/guide"
            className="flex items-center justify-between p-4 px-5 active:bg-surface-container-low transition-colors border-b border-surface-container-high"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant">
                <span className="material-symbols-outlined">menu_book</span>
              </div>
              <span className="font-['Plus_Jakarta_Sans'] text-[17px] text-on-surface">领养指南</span>
            </div>
            <span className="material-symbols-outlined text-outline">chevron_right</span>
          </Link>

          <Link
            to="/settings"
            className="flex items-center justify-between p-4 px-5 active:bg-surface-container-low transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant">
                <span className="material-symbols-outlined">settings</span>
              </div>
              <span className="font-['Plus_Jakarta_Sans'] text-[17px] text-on-surface">设置</span>
            </div>
            <span className="material-symbols-outlined text-outline">chevron_right</span>
          </Link>
        </section>

        <section className="mt-section-padding pt-4 pb-4">
          <button
            onClick={handleSignOut}
            className="w-full py-4 rounded-full bg-surface-container-lowest border border-outline-variant text-error font-['Plus_Jakarta_Sans'] text-[20px] font-semibold shadow-[0_4px_20px_rgba(74,50,31,0.02)] active:scale-[0.98] transition-transform"
          >
            退出登录
          </button>
        </section>

        {applications.length > 0 && (
          <section className="mt-4 mb-section-padding">
            <h3 className="font-['Plus_Jakarta_Sans'] text-[20px] font-semibold text-on-surface mb-4">最近申请</h3>
            <div className="flex flex-col gap-3">
              {applications.slice(0, 3).map((app) => {
                const statusInfo = STATUS_MAP[app.status] || STATUS_MAP.pending
                return (
                  <div
                    key={app.id}
                    className="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_4px_20px_rgba(74,50,31,0.04)] flex items-center gap-4"
                  >
                    <SafeImage
                      className="w-14 h-14 rounded-xl object-cover"
                      src={app.pets?.image_url || ''}
                      alt={app.pets?.name || ''}
                      text={app.pets?.name?.charAt(0) || ''}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-['Plus_Jakarta_Sans'] text-[17px] font-medium text-on-surface">
                        {app.pets?.name || '未知宠物'}
                      </p>
                      <p className="font-['Plus_Jakarta_Sans'] text-[13px] text-on-surface-variant truncate">
                        {app.pets?.breed || ''}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full font-['Plus_Jakarta_Sans'] text-[11px] font-medium ${statusInfo.class}`}>
                      {statusInfo.label}
                    </span>
                  </div>
                )
              })}
            </div>
          </section>
        )}
      </main>
      <BottomNav />
    </div>
  )
}
