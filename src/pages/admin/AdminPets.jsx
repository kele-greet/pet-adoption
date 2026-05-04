import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useToast } from '../../components/Toast'
import Modal from '../../components/Modal'

const PAGE_SIZE = 10
const GENDER_LABELS = { male: '男生', female: '女生' }
const STATUS_LABELS = { available: '可领养', adopted: '已领养', pending: '审核中' }
const CATEGORY_OPTIONS = [
  { value: 'dog', label: '狗狗' },
  { value: 'cat', label: '猫咪' },
  { value: 'other', label: '其他' },
]
const HEALTH_STATUS_OPTIONS = ['已驱虫', '已打疫苗', '已绝育', '健康']
const emptyPet = { name: '', breed: '', age: '', gender: 'male', size: '中型', city: '成都', image_url: '', description: '', health_status: [], status: 'available', category: 'dog' }

export default function AdminPets() {
  const { addToast } = useToast()
  const [pets, setPets] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [form, setForm] = useState(emptyPet)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [processing, setProcessing] = useState(false)

  useEffect(() => { loadPets() }, [page, filter])

  async function loadPets() {
    setLoading(true)
    let query = supabase.from('pets').select('*', { count: 'exact' })
    
    if (filter !== 'all') {
      query = query.eq('status', filter)
    }
    
    query = query.order('created_at', { ascending: false }).range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1)
    const { data, count, error } = await query
    
    if (error) {
      addToast('加载失败: ' + error.message, 'error')
    } else {
      setPets(data || [])
      setTotal(count || 0)
    }
    setLoading(false)
  }

  const filtered = pets.filter((p) => !search || p.name.includes(search) || p.breed.includes(search))

  function openAdd() { 
    setForm(emptyPet)
    setEditingId(null)
    setShowForm(true)
  }

  function openEdit(pet) {
    setForm({ ...pet, health_status: pet.health_status || [] })
    setEditingId(pet.id)
    setShowForm(true)
  }

  function toggleHealth(item) {
    setForm((prev) => {
      const arr = prev.health_status || []
      return {
        ...prev,
        health_status: arr.includes(item) ? arr.filter((h) => h !== item) : [...arr, item],
      }
    })
  }

  async function savePet() {
    if (!form.name || !form.breed) {
      addToast('请填写名称和品种', 'error')
      return
    }

    setProcessing(true)
    const payload = { ...form }

    if (editingId) {
      const { error } = await supabase.from('pets').update(payload).eq('id', editingId)
      if (error) {
        addToast('更新失败: ' + error.message, 'error')
        setProcessing(false)
        return
      }
      addToast('已更新')
    } else {
      const { error } = await supabase.from('pets').insert(payload)
      if (error) {
        addToast('添加失败: ' + error.message, 'error')
        setProcessing(false)
        return
      }
      addToast('已添加')
    }

    setShowForm(false)
    setProcessing(false)
    loadPets()
  }

  async function deletePet() {
    setProcessing(true)
    const { error } = await supabase.from('pets').delete().eq('id', deleteId)
    if (error) {
      addToast('删除失败: ' + error.message, 'error')
    } else {
      addToast('已删除')
    }
    setDeleteId(null)
    setProcessing(false)
    loadPets()
  }

  const inputCls = "w-full h-10 bg-slate-50 rounded-lg px-3 text-sm border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500"

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>宠物管理</h2>
        <button onClick={openAdd} disabled={processing} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
          <span className="material-symbols-outlined text-lg">add</span>
          添加宠物
        </button>
      </div>

      <div className="flex gap-3 mb-4 flex-wrap">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="搜索名称或品种..." className="h-9 bg-white rounded-lg px-3 text-sm border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 w-56" />
        <select value={filter} onChange={(e) => { setFilter(e.target.value); setPage(0) }} className="h-9 bg-white rounded-lg px-3 text-sm border border-slate-200">
              <option value="all">全部</option>
              <option value="available">可领养</option>
              <option value="pending">审核中</option>
              <option value="adopted">已领养</option>
            </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b">
              <tr>
                {['宠物', '品种', '分类', '年龄', '状态', '操作'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-slate-600" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                  <td className="px-4 py-3 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-slate-100 overflow-hidden flex-shrink-0">
                      {p.image_url ? <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" /> : <span className="material-symbols-outlined text-slate-400 w-full h-full flex items-center justify-center">pets</span>}
                    </div>
                    <div>
                      <p className="font-medium text-slate-800" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{p.name}</p>
                      <p className="text-xs text-slate-400" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{p.city}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-500" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{p.breed}</td>
                  <td className="px-4 py-3 text-slate-500" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    <span className="px-2 py-0.5 rounded-full text-xs bg-indigo-100 text-indigo-700">
                      {CATEGORY_OPTIONS.find((c) => c.value === p.category)?.label || '其他'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{p.age}</td>
                  <td className="px-4 py-3">
              <span className={`px-2 py-0.5 rounded-full text-xs ${p.status === 'available' ? 'bg-emerald-100 text-emerald-700' : p.status === 'adopted' ? 'bg-slate-100 text-slate-500' : 'bg-amber-100 text-amber-700'}`} style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                {STATUS_LABELS[p.status] || p.status}
              </span>
            </td>
            <td className="px-4 py-3 flex gap-2">
              <button onClick={() => openEdit(p)} disabled={processing} className="text-indigo-600 hover:text-indigo-800 text-xs disabled:opacity-50" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>编辑</button>
              <button onClick={() => setDeleteId(p.id)} disabled={processing} className="text-rose-600 hover:text-rose-800 text-xs disabled:opacity-50" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>删除</button>
            </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400 text-sm" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    暂无数据
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <div className="flex items-center justify-between px-4 py-3 border-t">
            <span className="text-xs text-slate-400" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>共 {total} 条</span>
            <div className="flex gap-2">
              <button disabled={page === 0 || processing} onClick={() => setPage(page - 1)} className="px-3 py-1 rounded border border-slate-200 text-xs disabled:opacity-30">上一页</button>
              <button disabled={(page + 1) * PAGE_SIZE >= total || processing} onClick={() => setPage(page + 1)} className="px-3 py-1 rounded border border-slate-200 text-xs disabled:opacity-30">下一页</button>
            </div>
          </div>
        </div>
      )}

      <Modal open={showForm} onClose={() => !processing && setShowForm(false)} title={editingId ? '编辑宠物' : '添加宠物'} onConfirm={savePet} confirmText={processing ? '处理中...' : '保存'} confirmDisabled={processing}>
        <div className="flex flex-col gap-3 max-h-[60vh] overflow-y-auto pr-1">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>名称</label>
            <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="宠物名称" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>分类</label>
              <select className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>品种</label>
              <input className={inputCls} value={form.breed} onChange={(e) => setForm({ ...form, breed: e.target.value })} placeholder="例如：金毛寻回犬" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>年龄</label>
              <input className={inputCls} value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} placeholder="例如：2岁" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>性别</label>
              <select className={inputCls} value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="male">男生</option>
                <option value="female">女生</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>体型</label>
            <select className={inputCls} value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })}>
              <option value="小型">小型</option>
              <option value="中型">中型</option>
              <option value="大型">大型</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>城市</label>
            <input className={inputCls} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="例如：成都" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>图片URL</label>
            <input className={inputCls} value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>健康状况（可多选）</label>
            <div className="flex flex-wrap gap-2">
              {HEALTH_STATUS_OPTIONS.map((item) => {
                const selected = (form.health_status || []).includes(item)
                return (
                  <button key={item} type="button" onClick={() => toggleHealth(item)}
                    className={`px-3 py-1.5 rounded-full text-xs border transition-all ${
                      selected ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    {item}
                  </button>
                )
              })}
            </div>
          </div>
          {editingId && (
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>状态</label>
              <select className={inputCls} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="available">可领养</option>
                <option value="pending">审核中</option>
                <option value="adopted">已领养</option>
              </select>
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>描述</label>
            <textarea className={inputCls + ' h-20 resize-none'} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="宠物描述..." />
          </div>
        </div>
      </Modal>

      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="确认删除" onConfirm={deletePet} confirmText={processing ? '删除中...' : '删除'} confirmDisabled={processing} danger>
        <p className="text-sm text-slate-600" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>删除后不可恢复，确定要删除吗？</p>
      </Modal>
    </div>
  )
}
