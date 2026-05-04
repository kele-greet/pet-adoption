import Header from '../components/Header'
import BottomNav from '../components/BottomNav'

export default function About() {
  return (
    <div className="min-h-screen bg-surface pb-[100px]">
      <Header />
      <main className="pt-[80px] px-margin-side max-w-2xl mx-auto">
        <section className="flex flex-col items-center pt-8 pb-6">
          <span className="material-symbols-outlined text-primary text-6xl mb-4">pets</span>
          <h1 className="font-['Plus_Jakarta_Sans'] text-[30px] font-bold text-on-surface mb-3">
            Paws &amp; Home
          </h1>
          <p className="font-['Plus_Jakarta_Sans'] text-[17px] text-on-surface-variant text-center leading-relaxed max-w-md">
            致力于为流浪动物寻找温暖的永远之家，连接爱心人士与需要帮助的小生命。
          </p>
        </section>

        <section className="bg-surface-container-lowest rounded-3xl shadow-[0_4px_20px_rgba(74,50,31,0.04)] overflow-hidden mb-section-padding">
          <div className="p-6 border-b border-surface-container-high">
            <h2 className="font-['Plus_Jakarta_Sans'] text-[20px] font-semibold text-on-surface mb-2">我们的使命</h2>
            <p className="font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface-variant leading-relaxed">
              Paws &amp; Home 是一个专注于宠物领养的公益平台。我们相信每一只流浪动物都值得拥有一个温暖的家。
              通过连接救助站、寄养家庭和领养人，我们让领养过程更加透明、便捷和温暖。
            </p>
          </div>

          <div className="p-6 border-b border-surface-container-high">
            <h2 className="font-['Plus_Jakarta_Sans'] text-[20px] font-semibold text-on-surface mb-4">联系方式</h2>
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined">mail</span>
                </div>
                <div>
                  <p className="font-['Plus_Jakarta_Sans'] text-[15px] font-medium text-on-surface">电子邮箱</p>
                  <p className="font-['Plus_Jakarta_Sans'] text-[13px] text-on-surface-variant">contact@pawsandhome.com</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined">call</span>
                </div>
                <div>
                  <p className="font-['Plus_Jakarta_Sans'] text-[15px] font-medium text-on-surface">联系电话</p>
                  <p className="font-['Plus_Jakarta_Sans'] text-[13px] text-on-surface-variant">400-888-9999</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined">location_on</span>
                </div>
                <div>
                  <p className="font-['Plus_Jakarta_Sans'] text-[15px] font-medium text-on-surface">办公地址</p>
                  <p className="font-['Plus_Jakarta_Sans'] text-[13px] text-on-surface-variant">四川省成都市高新区天府大道中段100号</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6">
            <h2 className="font-['Plus_Jakarta_Sans'] text-[20px] font-semibold text-on-surface mb-4">常见问题</h2>
            <div className="flex flex-col gap-4">
              {[
                { q: '如何领养宠物？', a: '浏览宠物列表，找到心仪的宠物后点击"立即申请领养"，填写相关信息即可提交申请。' },
                { q: '领养需要什么条件？', a: '年满18周岁，有稳定收入和固定住所，全家同意养宠，愿意接受定期回访。' },
                { q: '领养是否收费？', a: '领养本身免费，但你可能需要承担宠物的绝育、疫苗等基础医疗费用。' },
                { q: '审核需要多久？', a: '通常需要3-7个工作日，具体时间取决于申请量和救助站审核进度。' },
              ].map((faq, idx) => (
                <details key={idx} className="group">
                  <summary className="font-['Plus_Jakarta_Sans'] text-[15px] font-medium text-on-surface cursor-pointer list-none flex justify-between items-center py-2">
                    {faq.q}
                    <span className="material-symbols-outlined text-outline group-open:rotate-180 transition-transform">
                      expand_more
                    </span>
                  </summary>
                  <p className="font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface-variant mt-2 pl-0 leading-relaxed">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <BottomNav />
    </div>
  )
}
