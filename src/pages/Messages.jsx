import Header from '../components/Header'
import BottomNav from '../components/BottomNav'
import PlaceholderPage from '../components/PlaceholderPage'

export default function Messages() {
  return (
    <div className="min-h-screen bg-surface pb-[100px]">
      <Header />
      <PlaceholderPage
        title="消息中心"
        icon="notifications"
        description="消息通知功能正在开发中~"
      />
      <BottomNav />
    </div>
  )
}
