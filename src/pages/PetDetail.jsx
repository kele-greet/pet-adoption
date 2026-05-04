import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import Header from '../components/Header'
import SafeImage from '../components/SafeImage'

const GENDER_LABELS = { male: '男生', female: '女生' }
const GENDER_COLORS = { male: '#3b82f6', female: '#ec4899' }

export default function PetDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [pet, setPet] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPet()

    const channel = supabase
      .channel(`pet-detail-${id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pets', filter: `id=eq.${id}` },
        () => fetchPet()
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [id])

  async function fetchPet() {
    setLoading(true)
    const { data, error } = await supabase
      .from('pets')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('获取宠物详情失败:', error.message)
    } else {
      setPet(data)
    }
    setLoading(false)
  }

  const handleAdopt = () => {
    if (!user) {
      navigate('/login', { state: { from: `/pet/${id}` } })
      return
    }
    navigate(`/adopt/${id}`)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!pet) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <p className="text-on-surface-variant">宠物不存在</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-surface">
      <Header />
      <div className="max-w-md mx-auto min-h-screen relative pb-32 bg-surface-container-lowest shadow-sm">
        <div className="relative w-full h-[420px]">
          <SafeImage
            className="w-full h-full object-cover"
            src={pet.image_url}
            alt={pet.name}
            text={pet.name}
          />
          <div className="absolute top-0 left-0 w-full p-margin-side pt-12 flex justify-between items-center z-10">
            <button
              onClick={() => navigate('/')}
              className="w-10 h-10 rounded-full bg-surface-container-lowest/80 backdrop-blur-md flex items-center justify-center text-on-surface shadow-[0_4px_20px_rgba(74,50,31,0.08)] active:scale-95 transition-transform"
            >
              <span className="material-symbols-outlined text-xl">arrow_back</span>
            </button>
          </div>
          <div className="absolute bottom-10 left-0 w-full flex justify-center gap-2 z-10">
            <div className="w-6 h-1.5 rounded-full bg-surface-container-lowest"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-surface-container-lowest/50 backdrop-blur"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-surface-container-lowest/50 backdrop-blur"></div>
          </div>
        </div>

        <div className="bg-surface-container-lowest relative -mt-6 rounded-t-4xl px-margin-side pt-8 z-20 flex flex-col gap-section-padding">
          <div className="flex flex-col gap-3">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="font-['Plus_Jakarta_Sans'] text-[30px] font-bold leading-[38px] text-on-surface">
                  {pet.name}
                </h1>
                <p className="font-['Plus_Jakarta_Sans'] text-[17px] leading-[24px] text-on-surface-variant mt-1">
                  {pet.breed}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-2">
              <span className="bg-surface-container-low text-on-surface-variant px-3 py-1 rounded-full font-['Plus_Jakarta_Sans'] text-[13px] font-semibold border border-outline-variant/30">
                {pet.age}
              </span>
              <span className="bg-surface-container-low text-on-surface-variant px-3 py-1 rounded-full font-['Plus_Jakarta_Sans'] text-[13px] font-semibold border border-outline-variant/30 flex items-center gap-1">
                {GENDER_LABELS[pet.gender] || pet.gender}
                <span className="material-symbols-outlined text-[14px]" style={{ color: GENDER_COLORS[pet.gender] }}>
                  {pet.gender}
                </span>
              </span>
              <span className="bg-surface-container-low text-on-surface-variant px-3 py-1 rounded-full font-['Plus_Jakarta_Sans'] text-[13px] font-semibold border border-outline-variant/30">
                {pet.size}
              </span>
            </div>
          </div>

          {pet.health_status && pet.health_status.length > 0 && (
            <div className="grid grid-cols-3 gap-3">
              {pet.health_status.map((status, idx) => (
                <div
                  key={idx}
                  className="bg-surface-container-low rounded-2xl p-4 flex flex-col items-center justify-center gap-2 border border-surface-variant/50"
                >
                  <span className="material-symbols-outlined text-secondary text-2xl">
                    {status.includes('绝育') ? 'health_and_safety' : status.includes('疫苗') ? 'vaccines' : 'verified'}
                  </span>
                  <span className="font-['Plus_Jakarta_Sans'] text-[13px] font-semibold text-on-surface">
                    {status}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div>
            <h3 className="font-['Plus_Jakarta_Sans'] text-[20px] font-semibold text-on-surface mb-3">
              关于{pet.name}
            </h3>
            <div className="bg-surface p-5 rounded-2xl text-on-surface-variant font-['Plus_Jakarta_Sans'] text-[15px] leading-relaxed border border-outline-variant/20 shadow-[0_2px_10px_rgba(74,50,31,0.02)]">
              {pet.description || '暂无描述'}
            </div>
          </div>

          <div>
            <h3 className="font-['Plus_Jakarta_Sans'] text-[20px] font-semibold text-on-surface mb-3">
              领养要求
            </h3>
            <div className="flex flex-col gap-4 pb-6">
              {[
                { icon: 'badge', title: '实名认证', desc: '需提供有效身份证件' },
                { icon: 'home', title: '固定住所', desc: '自有住房或允许养宠的租房' },
                { icon: 'account_balance_wallet', title: '经济能力', desc: '有稳定的收入来源' },
                { icon: 'diversity_1', title: '全家同意', desc: '同住家庭成员一致同意' },
                { icon: 'handshake', title: '定期回访', desc: '接受前期照片或视频回访' },
              ].map((req, idx) => (
                <div key={idx} className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-on-primary-fixed text-xl">
                      {req.icon}
                    </span>
                  </div>
                  <div className={`flex-1 ${idx < 4 ? 'border-b border-surface-variant pb-4' : ''}`}>
                    <p className="font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface font-medium">
                      {req.title}
                    </p>
                    <p className="font-['Plus_Jakarta_Sans'] text-[11px] font-medium text-on-surface-variant mt-0.5">
                      {req.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="fixed bottom-0 left-0 w-full max-w-md mx-auto bg-surface-container-lowest/95 backdrop-blur-lg border-t border-outline-variant/20 px-margin-side py-4 z-50 flex gap-4 shadow-[0_-8px_30px_rgba(74,50,31,0.04)] pb-8 pt-4">
          <button
            onClick={() => alert('救助人联系方式\n电话: 400-888-9999\n邮箱: contact@pawsandhome.com')}
            className="flex-1 py-3.5 rounded-full border border-outline text-on-surface text-[13px] font-semibold flex justify-center items-center gap-2 active:scale-95 transition-transform" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            <span className="material-symbols-outlined text-[18px]">chat</span>
            联系救助人
          </button>
          {pet.status === 'adopted' ? (
            <div className="flex-[1.5] py-3.5 rounded-full bg-surface-container-high text-on-surface-variant text-[13px] font-semibold flex justify-center items-center gap-2 cursor-not-allowed" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
              已被领养
            </div>
          ) : pet.status === 'pending' ? (
            <div className="flex-[1.5] py-3.5 rounded-full bg-surface-container-high text-on-surface-variant text-[13px] font-semibold flex justify-center items-center gap-2 cursor-not-allowed" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              <span className="material-symbols-outlined text-[18px]">hourglass_empty</span>
              审核中
            </div>
          ) : (
            <button
              onClick={handleAdopt}
              className="flex-[1.5] py-3.5 rounded-full bg-primary-container text-on-primary-container text-[13px] font-semibold flex justify-center items-center gap-2 shadow-md active:scale-95 transition-transform"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              <span className="material-symbols-outlined text-[18px]">pets</span>
              立即申请领养
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
