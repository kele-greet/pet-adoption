import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'

export default function AdminDashboard() {
  const [stats, setStats] = useState({ pets: 0, pending: 0, approved: 0, rejected: 0 })
  const [recentApps, setRecentApps] = useState([])
  const [breedCounts, setBreedCounts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const [
      { count: petCount },
      { count: pendingCount },
      { count: approvedCount },
      { count: rejectedCount },
      { data: recent },
      { data: pets },
    ] = await Promise.all([
      supabase.from('pets').select('*', { count: 'exact', head: true }).eq('status', 'available'),
      supabase.from('adoption_applications').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('adoption_applications').select('*', { count: 'exact', head: true }).eq('status', 'approved'),
      supabase.from('adoption_applications').select('*', { count: 'exact', head: true }).eq('status', 'rejected'),
      supabase.from('adoption_applications').select('*, pets(name)').order('created_at', { ascending: false }).limit(5),
      supabase.from('pets').select('breed').eq('status', 'available'),
    ])

    setStats({ pets: petCount || 0, pending: pendingCount || 0, approved: approvedCount || 0, rejected: rejectedCount || 0 })
    setRecentApps(recent || [])

    const breedMap = {}
    pets?.forEach((p) => { breedMap[p.breed] = (breedMap[p.breed] || 0) + 1 })
    setBreedCounts(Object.entries(breedMap).sort((a, b) => b[1] - a[1]))
    setLoading(false)
  }

  const cards = [
    { label: '待领养宠物', value: stats.pets, icon: 'pets', color: 'bg-emerald-500' },
    { label: '待审核申请', value: stats.pending, icon: 'hourglass_empty', color: 'bg-amber-500' },
    { label: '已通过申请', value: stats.approved, icon: 'check_circle', color: 'bg-indigo-500' },
    { label: '已拒绝申请', value: stats.rejected, icon: 'cancel', color: 'bg-rose-500' },
  ]

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-800 mb-6" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>仪表盘</h2>

      <div className="grid grid-cols-4 gap-4 mb-8">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 mb-1" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{c.label}</p>
                <p className="text-3xl font-bold text-slate-800" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{c.value}</p>
              </div>
              <div className={`w-10 h-10 ${c.color} rounded-lg flex items-center justify-center`}>
                <span className="material-symbols-outlined text-white">{c.icon}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-800 mb-4" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>品种分布</h3>
          <div className="space-y-3">
            {breedCounts.map(([breed, count]) => {
              const total = breedCounts.reduce((s, [, c]) => s + c, 0)
              const pct = Math.round((count / total) * 100)
              return (
                <div key={breed}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-600" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{breed}</span>
                    <span className="text-slate-400" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{pct}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className="bg-indigo-500 h-2 rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-800 mb-4" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>最近申请</h3>
          <div className="space-y-3">
            {recentApps.map((app) => (
              <div key={app.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                <div>
                  <p className="text-sm font-medium text-slate-700" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    {app.applicant_name} → {app.pets?.name || '未知'}
                  </p>
                  <p className="text-xs text-slate-400" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    {new Date(app.created_at).toLocaleDateString('zh-CN')}
                  </p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  app.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                  app.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                  'bg-rose-100 text-rose-700'
                }`} style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  {app.status === 'pending' ? '待审核' : app.status === 'approved' ? '已通过' : '已拒绝'}
                </span>
              </div>
            ))}
            {recentApps.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-4">暂无申请</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
