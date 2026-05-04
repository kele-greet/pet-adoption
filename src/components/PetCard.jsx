import { useNavigate } from 'react-router-dom'
import SafeImage from './SafeImage'

const GENDER_ICONS = {
  male: { icon: 'male', color: '#3b82f6' },
  female: { icon: 'female', color: '#ec4899' },
}

export default function PetCard({ pet, isFavorited, onToggleFavorite, user }) {
  const navigate = useNavigate()
  const genderInfo = GENDER_ICONS[pet.gender] || GENDER_ICONS.male

  function handleFavorite(e) {
    e.preventDefault()
    e.stopPropagation()
    if (!user) {
      navigate('/login')
      return
    }
    onToggleFavorite()
  }

  return (
    <a
      href={`/pet/${pet.id}`}
      onClick={(e) => { e.preventDefault(); navigate(`/pet/${pet.id}`) }}
      className="bg-surface-container-lowest rounded-2xl shadow-[0_4px_20px_rgba(74,50,31,0.04)] hover:shadow-[0_8px_30px_rgba(74,50,31,0.08)] transition-all duration-300 active:scale-95 flex flex-col overflow-hidden cursor-pointer"
    >
      <div className="relative aspect-square">
        <SafeImage
          className="w-full h-full object-cover rounded-t-[16px]"
          src={pet.image_url}
          alt={pet.name}
          text={pet.name}
        />
        <button
          className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-white/80 backdrop-blur-md rounded-full shadow-sm hover:scale-110 transition-transform"
          onClick={handleFavorite}
        >
          <span
            className="material-symbols-outlined text-[18px]"
            style={{
              color: isFavorited ? '#e91e63' : '#6b7280',
              fontVariationSettings: isFavorited ? "'FILL' 1" : "'FILL' 0",
            }}
          >
            favorite
          </span>
        </button>
        {pet.status === 'adopted' && (
          <div className="absolute top-3 left-3 bg-surface-container-high text-on-surface-variant px-2 py-1 rounded-md font-['Plus_Jakarta_Sans'] text-[11px] font-medium flex items-center gap-1">
            <span className="material-symbols-outlined text-[12px]">check_circle</span>
            已领养
          </div>
        )}
        {pet.status === 'pending' && (
          <div className="absolute top-3 left-3 bg-tertiary-container text-on-tertiary-container px-2 py-1 rounded-md font-['Plus_Jakarta_Sans'] text-[11px] font-medium flex items-center gap-1">
            <span className="material-symbols-outlined text-[12px]">hourglass_empty</span>
            审核中
          </div>
        )}
        {pet.status === 'available' && (
          <div className="absolute top-3 left-3 bg-secondary-container text-on-secondary-container px-2 py-1 rounded-md font-['Plus_Jakarta_Sans'] text-[11px] font-medium">
            可领养
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col gap-1">
        <div className="flex justify-between items-center">
          <h3 className="font-['Plus_Jakarta_Sans'] text-[20px] font-semibold text-on-surface truncate">
            {pet.name}
          </h3>
          <span
            className="material-symbols-outlined text-[18px]"
            style={{ color: genderInfo.color }}
          >
            {genderInfo.icon}
          </span>
        </div>
        <div className="flex flex-wrap gap-2 mt-1">
          <span className="font-['Plus_Jakarta_Sans'] text-[11px] font-medium bg-surface-container-high text-on-surface-variant px-2 py-0.5 rounded-full">
            {pet.breed}
          </span>
          <span className="font-['Plus_Jakarta_Sans'] text-[11px] font-medium bg-surface-container-high text-on-surface-variant px-2 py-0.5 rounded-full">
            {pet.age}
          </span>
        </div>
        <div className="flex items-center gap-1 mt-2 text-outline">
          <span className="material-symbols-outlined text-[14px]">location_on</span>
          <span className="font-['Plus_Jakarta_Sans'] text-[11px] font-medium">{pet.city || '成都'}市</span>
        </div>
      </div>
    </a>
  )
}
