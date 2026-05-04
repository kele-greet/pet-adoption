import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useToast } from '../../components/Toast'
import Modal from '../../components/Modal'

const PAGE_SIZE = 10
const STATUS_LABELS = { pending: '待审核', approved: '已通过', rejected: '已拒绝' }

export default function AdminApplications() {
  const { addToast } = useToast()
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [detailApp, setDetailApp] = useState(null)
  const [rejectNotes, setRejectNotes] = useState('')
  const [showReject, setShowReject] = useState(null)
  const [processing, setProcessing] = useState(false)

  useEffect(() => { loadApps() }, [page, filter])

  async function loadApps() {
    setLoading(true)
    let q = supabase.from('adoption_applications').select('*, pets(name, breed)', { count: 'exact' })
    if (filter !== 'all') q = q.eq('status', filter)
    q = q.order('created_at', { ascending: false }).range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1)
    const { data, count } = await q
    setApps(data || [])
    setTotal(count || 0)
    setLoading(false)
  }

  const filtered = apps.filter((a) => !search || a.applicant_name.includes(search) || (a.pets?.name && a.pets.name.includes(search)))

  async function updateStatus(id, status, petId) {
    if (processing) return
    setProcessing(true)
    const updates = { status, reviewed_at: new Date().toISOString() }
    if (status === 'rejected') updates.review_notes = rejectNotes

    if (status === 'approved' && petId) {
      const { data: pet } = await supabase.from('pets').select('status').eq('id', petId).single()
      if (pet && pet.status === 'adopted') {
        addToast('该宠物已被领养，无法重复通过', 'error')
        setProcessing(false)
        return
      }
    }

    const { error } = await supabase.from('adoption_applications').update(updates).eq('id', id)
    if (error) { addToast('操作失败: ' + error.message, 'error'); setProcessing(false); return }

    if (status === 'approved' && petId) {
      await supabase.from('pets').update({ status: 'adopted' }).eq('id', petId)
    }

    if (status === 'rejected' && petId) {
      const { count } = await supabase.from('adoption_applications').select('*', { count: 'exact', head: true }).eq('pet_id', petId).eq('status', 'pending')
      if (count === 0) {
        await supabase.from('pets').update({ status: 'available' }).eq('id', petId)
      }
    }

    addToast(status === 'approved' ? '已通过' : '已拒绝')
    setShowReject(null)
    setRejectNotes('')
    setProcessing(false)
    loadApps()
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-800 mb-6" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>领养申请管理</h2>
      <div className="flex gap-3 mb-4">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="搜索申请人或宠物..." className="h-9 bg-white rounded-lg px-3 text-sm border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 w-56" />
        <select value={filter} onChange={(e) => { setFilter(e.target.value); setPage(0) }} className="h-9 bg-white rounded-lg px-3 text-sm border border-slate-200">
          <option value="all">全部状态</option>
          <option value="pending">待审核</option>
          <option value="approved">已通过</option>
          <option value="rejected">已拒绝</option>
        </select>
      </div>
      {loading ? (
        <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" /></div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b">
              <tr>
                {['申请人', '宠物', '住房', '申请时间', '状态', '操作'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-slate-600" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800 text-sm" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{a.applicant_name}</p>
                    <p className="text-xs text-slate-400" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{a.phone}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-sm" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{a.pets?.name || '-'}</td>
                  <td className="px-4 py-3 text-slate-500 text-sm" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{a.housing_type}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{new Date(a.created_at).toLocaleDateString('zh-CN')}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      a.status === 'pending' ? 'bg-amber-100 text-amber-700' : a.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`} style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{STATUS_LABELS[a.status]}</span>
                  </td>
                  <td className="px-4 py-3 flex gap-2">
                    <button onClick={() => setDetailApp(a)} className="text-indigo-600 hover:text-indigo-800 text-xs" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>详情</button>
                    {a.status === 'pending' && (
                      <>
                        <button onClick={() => updateStatus(a.id, 'approved', a.pet_id)} disabled={processing} className="text-emerald-600 hover:text-emerald-800 text-xs disabled:opacity-30 disabled:cursor-not-allowed" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{processing ? '处理中...' : '通过'}</button>
                        <button onClick={() => setShowReject({ id: a.id, pet_id: a.pet_id })} disabled={processing} className="text-rose-600 hover:text-rose-800 text-xs disabled:opacity-30 disabled:cursor-not-allowed" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>拒绝</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400 text-sm" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>暂无数据</td></tr>}
            </tbody>
          </table>
          <div className="flex items-center justify-between px-4 py-3 border-t">
            <span className="text-xs text-slate-400" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>共 {total} 条</span>
            <div className="flex gap-2">
              <button disabled={page === 0} onClick={() => setPage(page - 1)} className="px-3 py-1 rounded border border-slate-200 text-xs disabled:opacity-30">上一页</button>
              <button disabled={(page + 1) * PAGE_SIZE >= total} onClick={() => setPage(page + 1)} className="px-3 py-1 rounded border border-slate-200 text-xs disabled:opacity-30">下一页</button>
            </div>
          </div>
        </div>
      )}

      <Modal open={!!detailApp} onClose={() => setDetailApp(null)} title="申请详情">
        {detailApp && (
          <div className="flex flex-col gap-2 text-sm">
            <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}><strong>申请人:</strong> {detailApp.applicant_name}</p>
            <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}><strong>电话:</strong> {detailApp.phone}</p>
            <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}><strong>邮箱:</strong> {detailApp.email}</p>
            <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}><strong>地址:</strong> {detailApp.address}</p>
            <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}><strong>年龄:</strong> {detailApp.applicant_age || '-'}</p>
            <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}><strong>职业:</strong> {detailApp.applicant_occupation || '-'}</p>
            <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}><strong>住房:</strong> {detailApp.housing_type}</p>
            <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}><strong>经验:</strong> {detailApp.experience}</p>
            <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}><strong>理由:</strong> {detailApp.reason}</p>
            <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}><strong>宠物:</strong> {detailApp.pets?.name} ({detailApp.pets?.breed})</p>
          </div>
        )}
      </Modal>

      <Modal
        open={!!showReject}
        onClose={() => { if (!processing) { setShowReject(null); setRejectNotes('') } }}
        title="拒绝申请"
        onConfirm={() => updateStatus(showReject.id, 'rejected', showReject.pet_id)}
        confirmText={processing ? '处理中...' : '确认拒绝'}
        confirmDisabled={processing}
        danger
      >
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>拒绝原因（选填）</label>
          <textarea className="w-full h-20 bg-slate-50 rounded-lg p-3 text-sm border border-slate-200 outline-none resize-none" value={rejectNotes} onChange={(e) => setRejectNotes(e.target.value)} placeholder="填写拒绝原因..." />
        </div>
      </Modal>
    </div>
  )
}
