import Header from '../components/Header'
import BottomNav from '../components/BottomNav'
import PlaceholderPage from '../components/PlaceholderPage'

export default function Verify() {
  return (
    <div className="min-h-screen bg-surface pb-[100px]">
      <Header />
      <PlaceholderPage
        title="实名认证"
        icon="badge"
        description="实名认证功能正在开发中，完成认证可提高领养成功率~"
      />
      <BottomNav />
    </div>
  )
}
