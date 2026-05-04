import Header from '../components/Header'
import BottomNav from '../components/BottomNav'
import PlaceholderPage from '../components/PlaceholderPage'

export default function Guide() {
  return (
    <div className="min-h-screen bg-surface pb-[100px]">
      <Header />
      <PlaceholderPage
        title="领养指南"
        icon="menu_book"
        description="领养流程和注意事项正在整理中，稍后即可查看~"
      />
      <BottomNav />
    </div>
  )
}
