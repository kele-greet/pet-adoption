import Header from '../components/Header'
import BottomNav from '../components/BottomNav'
import PlaceholderPage from '../components/PlaceholderPage'

export default function Settings() {
  return (
    <div className="min-h-screen bg-surface pb-[100px]">
      <Header />
      <PlaceholderPage
        title="设置"
        icon="settings"
        description="个人设置功能正在开发中~"
      />
      <BottomNav />
    </div>
  )
}
