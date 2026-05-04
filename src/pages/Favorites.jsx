import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import Header from '../components/Header'
import BottomNav from '../components/BottomNav'
import SafeImage from '../components/SafeImage'

const GENDER_ICONS = {
  male: { icon: 'male', color: '#3b82f6' },
  female: { icon: 'female', color: '#ec4899' },
}

export default function Favorites() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [tableMissing, setTableMissing] = useState(false)

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    fetchFavorites()
  }, [user])

  async function fetchFavorites() {
    setLoading(true)
    setTableMissing(false)
    const { data, error } = await supabase
      .from('favorites')
      .select('id, pet_id, created_at, pets:pets(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      if (error.message?.includes('Could not find the table')) {
        setTableMissing(true)
      } else {
        console.error('获取收藏列表失败:', error.message)
      }
    } else {
      setFavorites(data || [])
    }
    setLoading(false)
  }

  async function removeFavorite(favId, e) {
    e.preventDefault()
    e.stopPropagation()
    const { error } = await supabase
      .from('favorites')
      .delete()
      .eq('id', favId)
    if (error && !error.message.includes('Could not find the table')) {
      console.error('取消收藏失败:', error.message)
    } else if (!error) {
      setFavorites((prev) => prev.filter((f) => f.id !== favId))
    }
  }

  return (
    <div className="min-h-screen bg-surface pb-[100px]">
      <Header />
      <main className="pt-[80px] px-margin-side max-w-2xl mx-auto">
        <section className="pt-4 pb-section-padding">
          <h1 className="font-['Plus_Jakarta_Sans'] text-[24px] font-semibold text-on-surface mb-6">
            我的收藏
          </h1>

          {tableMissing && (
            <div className="min-h-[40vh] flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 rounded-full bg-surface-container-high flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-outline text-4xl">database</span>
              </div>
              <p className="font-['Plus_Jakarta_Sans'] text-[17px] text-on-surface font-medium mb-2">
                收藏功能尚未启用
              </p>
              <p className="font-['Plus_Jakarta_Sans'] text-[13px] text-on-surface-variant mb-6 px-4">
                请先在 Supabase SQL Editor 中运行数据库迁移脚本 <br />
                <code className="text-primary-container text-[11px]">fix_pets_migration.sql</code>
              </p>
            </div>
          )}

          {!tableMissing && loading && (
            <div className="min-h-[40vh] flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          )}

          {!tableMissing && !loading && favorites.length === 0 && (
            <div className="min-h-[40vh] flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 rounded-full bg-surface-container-high flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-outline text-4xl">favorite</span>
              </div>
              <p className="font-['Plus_Jakarta_Sans'] text-[17px] text-on-surface font-medium mb-2">
                还没有收藏的宠物
              </p>
              <p className="font-['Plus_Jakarta_Sans'] text-[13px] text-on-surface-variant mb-6">
                去首页浏览可爱的小动物们吧
              </p>
              <Link
                to="/"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-on-primary font-['Plus_Jakarta_Sans'] text-[15px] font-semibold active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined text-[18px]">pets</span>
                去看看
              </Link>
            </div>
          )}

          {!tableMissing && !loading && favorites.length > 0 && (
            <div className="flex flex-col gap-inline-gap">
              {favorites.map((fav) => {
                const pet = fav.pets
                const genderInfo = GENDER_ICONS[pet?.gender] || GENDER_ICONS.male
                return (
                  <Link
                    key={fav.id}
                    to={`/pet/${pet.id}`}
                    className="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_4px_20px_rgba(74,50,31,0.04)] flex items-center gap-4 active:scale-[0.98] transition-transform"
                  >
                    <SafeImage
                      className="w-16 h-16 rounded-xl object-cover shrink-0"
                      src={pet?.image_url || ''}
                      alt={pet?.name || ''}
                      text={pet?.name?.charAt(0) || ''}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-['Plus_Jakarta_Sans'] text-[17px] font-semibold text-on-surface truncate">
                          {pet?.name || '未知宠物'}
                        </h3>
                        <span
                          className="material-symbols-outlined text-[14px]"
                          style={{ color: genderInfo.color }}
                        >
                          {genderInfo.icon}
                        </span>
                      </div>
                      <p className="font-['Plus_Jakarta_Sans'] text-[13px] text-on-surface-variant">
                        {pet?.breed} · {pet?.age}
                      </p>
                    </div>
                    <button
                      onClick={(e) => removeFavorite(fav.id, e)}
                      className="w-9 h-9 flex items-center justify-center bg-surface-container-high rounded-full hover:bg-surface-container-hover transition-colors shrink-0"
                    >
                      <span className="material-symbols-outlined text-on-surface-variant text-[18px]">heart_broken</span>
                    </button>
                  </Link>
                )
              })}
            </div>
          )}
        </section>
      </main>
      <BottomNav />
    </div>
  )
}
