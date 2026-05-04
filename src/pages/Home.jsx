import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import Header from '../components/Header'
import BottomNav from '../components/BottomNav'
import PetCard from '../components/PetCard'
import SafeImage from '../components/SafeImage'

const BREEDS = ['全部', '狗狗', '猫咪', '其他']
const BREED_CATEGORY_MAP = { '狗狗': 'dog', '猫咪': 'cat', '其他': 'other' }
const CATEGORY_FROM_BREED = (breed) => {
  if (!breed) return 'other'
  const b = breed.toLowerCase()
  if (
    b.includes('犬') || b.includes('狗') ||
    b.includes('金毛') || b.includes('拉布拉多') ||
    b.includes('哈士奇') || b.includes('二哈') ||
    b.includes('柯基') || b.includes('基') ||
    b.includes('泰迪') || b.includes('贵宾') ||
    b.includes('柴犬') || b.includes('德牧') || b.includes('牧羊') ||
    b.includes('萨摩') || b.includes('萨莫') ||
    b.includes('边牧') || b.includes('边境') ||
    b.includes('博美') || b.includes('比熊') ||
    b.includes('雪纳瑞') || b.includes('阿拉斯加') ||
    b.includes('秋田') || b.includes('法斗') || b.includes('斗牛') ||
    b.includes('松狮') || b.includes('杜宾') ||
    b.includes('吉娃娃') || b.includes('可卡') ||
    b.includes('巴哥') || b.includes('八哥') ||
    b.includes('沙皮') || b.includes('斑点') ||
    b.includes('约克夏') || b.includes('西施') ||
    b.includes('马犬') || b.includes('狼青') ||
    b.includes('蝴蝶') || b.includes('田园')
  ) return 'dog'
  if (
    b.includes('猫') || b.includes('喵') ||
    b.includes('英短') || b.includes('美短') ||
    b.includes('波斯') || b.includes('暹罗') ||
    b.includes('布偶') || b.includes('缅因') ||
    b.includes('折耳') || b.includes('无毛') ||
    b.includes('渐层') || b.includes('橘') ||
    b.includes('三花') || b.includes('狸花') ||
    b.includes('山东狮') || b.includes('异短') ||
    b.includes('阿比') || b.includes('孟加拉') ||
    b.includes('豹猫') || b.includes('奶牛')
  ) return 'cat'
  return 'other'
}

const CITIES = ['全部', '成都', '北京', '上海', '广州', '深圳', '杭州', '武汉', '重庆', '南京', '西安']

export default function Home() {
  const { user } = useAuth()
  const [pets, setPets] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeBreed, setActiveBreed] = useState('全部')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCity, setSelectedCity] = useState('全部')
  const [showCityPicker, setShowCityPicker] = useState(false)
  const [favoritePetIds, setFavoritePetIds] = useState(new Set())
  const searchInputRef = useRef(null)
  const cityRef = useRef(null)

  useEffect(() => {
    fetchPets()

    const channel = supabase
      .channel('home-pets')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pets' },
        () => fetchPets()
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  useEffect(() => {
    if (!user) {
      setFavoritePetIds(new Set())
      return
    }
    let cancelled = false
    supabase
      .from('favorites')
      .select('pet_id')
      .eq('user_id', user.id)
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) {
          if (error.message?.includes('Could not find the table')) return
          console.error('获取收藏列表失败:', error.message)
          return
        }
        setFavoritePetIds(new Set((data || []).map((f) => f.pet_id)))
      })
    return () => { cancelled = true }
  }, [user])

  async function toggleFavorite(petId) {
    if (!user) return
    const wasFavorited = favoritePetIds.has(petId)

    setFavoritePetIds((prev) => {
      const next = new Set(prev)
      if (wasFavorited) next.delete(petId)
      else next.add(petId)
      return next
    })

    if (wasFavorited) {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('pet_id', petId)
      if (error) {
        setFavoritePetIds((prev) => {
          const next = new Set(prev)
          next.add(petId)
          return next
        })
        if (!error.message.includes('Could not find the table')) {
          console.error('取消收藏失败:', error.message)
        }
      }
    } else {
      const { error } = await supabase
        .from('favorites')
        .insert({ user_id: user.id, pet_id: petId })
      if (error) {
        setFavoritePetIds((prev) => {
          const next = new Set(prev)
          next.delete(petId)
          return next
        })
        if (!error.message.includes('Could not find the table')) {
          console.error('收藏失败:', error.message)
        }
      }
    }
  }

  useEffect(() => {
    function handleClickOutside(e) {
      if (cityRef.current && !cityRef.current.contains(e.target)) {
        setShowCityPicker(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  async function fetchPets() {
    setLoading(true)
    let query = supabase.from('pets').select('*').eq('status', 'available')
    
    if (selectedCity !== '全部') {
      query = query.eq('city', selectedCity)
    }
    
    const { data, error } = await query.order('created_at', { ascending: false })

    if (error) {
      console.error('获取宠物列表失败:', error.message)
    } else {
      setPets(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchPets()
  }, [selectedCity])

  const filteredPets = pets.filter((pet) => {
    const inferredCategory = CATEGORY_FROM_BREED(pet.breed)
    const petCategory = (pet.category === 'dog' || pet.category === 'cat') ? pet.category : inferredCategory
    const categoryMatch =
      activeBreed === '全部' ||
      petCategory === BREED_CATEGORY_MAP[activeBreed]
    const searchMatch =
      !searchTerm ||
      pet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (pet.breed && pet.breed.toLowerCase().includes(searchTerm.toLowerCase()))
    return categoryMatch && searchMatch
  })

  return (
    <div className="min-h-screen bg-surface">
      <Header
        onSearchClick={() => {
          searchInputRef.current?.focus()
          searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }}
      />
      <main className="pt-20 px-margin-side max-w-5xl mx-auto flex flex-col gap-section-padding">
        <section className="flex flex-col gap-stack-gap pt-4">
          <div ref={cityRef} className="relative">
            <button
              onClick={() => setShowCityPicker(!showCityPicker)}
              className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
            >
              <span className="material-symbols-outlined text-primary text-[20px]">location_on</span>
              <span className="text-[13px] font-semibold tracking-[0.01em] text-on-surface-variant" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                当前位置：{selectedCity === '全部' ? '全部城市' : selectedCity + '市'}
              </span>
              <span className={`material-symbols-outlined text-outline text-[16px] transition-transform ${showCityPicker ? 'rotate-180' : ''}`}>
                expand_more
              </span>
            </button>
            {showCityPicker && (
              <div className="absolute top-full left-0 mt-2 bg-surface-container-lowest rounded-2xl shadow-[0_8px_30px_rgba(74,50,31,0.12)] border border-outline-variant/20 overflow-hidden z-30 min-w-[140px]">
                {CITIES.map((city) => (
                  <button
                    key={city}
                    onClick={() => { setSelectedCity(city); setShowCityPicker(false) }}
                    className={`w-full text-left px-5 py-3 text-[14px] hover:bg-surface-container transition-colors ${
                      selectedCity === city ? 'text-primary font-semibold bg-primary-container/10' : 'text-on-surface'
                    }`}
                    style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                  >
                    {city}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <span className="material-symbols-outlined text-outline text-[20px]">search</span>
            </div>
            <input
              ref={searchInputRef}
              className="w-full h-[48px] bg-[#F5F5F5] rounded-full pl-12 pr-5 focus:outline-none focus:ring-1.5 focus:ring-primary font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface placeholder:text-outline-variant border-none transition-all"
              placeholder="搜索品种、救助站..."
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </section>

        <section className="w-full overflow-hidden -mx-margin-side px-margin-side">
          <div className="flex gap-inline-gap overflow-x-auto hide-scrollbar pb-2">
            {BREEDS.map((breed) => (
              <button
                key={breed}
                onClick={() => setActiveBreed(breed)}
                className={`h-[32px] px-4 rounded-full font-['Plus_Jakarta_Sans'] text-[13px] font-semibold whitespace-nowrap shrink-0 transition-transform active:scale-95 ${
                  activeBreed === breed
                    ? 'bg-primary text-on-primary shadow-[0_4px_20px_rgba(74,50,31,0.04)]'
                    : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:bg-surface-container-low transition-colors'
                }`}
              >
                {breed}
              </button>
            ))}
          </div>
        </section>

        <section className="w-full rounded-2xl overflow-hidden relative h-[180px] shadow-[0_4px_20px_rgba(74,50,31,0.04)] group cursor-pointer">
          <div className="absolute inset-0 bg-gradient-to-r from-primary-fixed/90 to-transparent z-10 p-6 flex flex-col justify-center">
            <h2 className="font-['Plus_Jakarta_Sans'] text-[24px] font-semibold text-on-primary-fixed mb-2">
              给TA一个温暖的家
            </h2>
            <p className="font-['Plus_Jakarta_Sans'] text-[15px] text-on-primary-fixed-variant opacity-90 max-w-[60%]">
              成都市流浪动物领养日特别活动，来寻找你的毛茸茸伴侣。
            </p>
            <Link to="/about" className="mt-4 inline-flex items-center gap-1 font-['Plus_Jakarta_Sans'] text-[13px] font-semibold text-primary hover:underline">
              了解领养活动详情 <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          </div>
          <SafeImage
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            src="https://placehold.co/1200x400/FFDBC9/9B4500?text=%E7%BB%99TA%E4%B8%80%E4%B8%AA%E6%B8%A9%E6%9A%96%E7%9A%84%E5%AE%B6"
            alt="Banner"
            text="给TA一个温暖的家"
          />
        </section>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <section className="grid grid-cols-2 gap-inline-gap">
            {filteredPets.map((pet) => (
              <PetCard
                key={pet.id}
                pet={pet}
                isFavorited={favoritePetIds.has(pet.id)}
                onToggleFavorite={() => toggleFavorite(pet.id)}
                user={user}
              />
            ))}
          </section>
        )}

        {!loading && filteredPets.length === 0 && (
          <div className="text-center py-12 text-on-surface-variant">
            <span className="material-symbols-outlined text-4xl mb-2">pets</span>
            <p>暂无符合条件的宠物</p>
          </div>
        )}
      </main>
      <div className="pb-28 md:pb-10" />
      <BottomNav />
    </div>
  )
}
