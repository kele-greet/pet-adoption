import Header from '../components/Header'
import BottomNav from '../components/BottomNav'
import PlaceholderPage from '../components/PlaceholderPage'

export default function ProfilePets() {
  return (
    <div className="min-h-screen bg-surface pb-[100px]">
      <Header />
      <PlaceholderPage
        title="我的宠物"
        icon="pets"
        description="已领养的宠物档案功能正在开发中~"
      />
      <BottomNav />
    </div>
  )
}
