import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useToast } from '../../components/Toast'
import Modal from '../../components/Modal'

const PAGE_SIZE = 10

export default function AdminUsers() {
  const { addToast } = useToast()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [processing, setProcessing] = useState(false)
  const [toggleAdminId, setToggleAdminId] = useState(null)
  const [toggleDisableId, setToggleDisableId] = useState(null)

  useEffect(() => { loadUsers() }, [page])

  useEffect(() => {
    const sub = supabase.channel('admin-users-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => {
        loadUsers()
      })
      .subscribe()
    return () => supabase.removeChannel(sub)
  }, [])

  async function loadUsers() {
    setLoading(true)
    const { data: profiles, error } = await supabase.rpc('get_users_admin')

    if (!error && profiles) {
      const enriched = await Promise.all(
        profiles.map(async (p) => {
          const { count: appCount } = await supabase
            .from('adoption_applications')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', p.id)
          return { ...p, app_count: appCount || 0 }
        })
      )
      setUsers(enriched.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE))
      setTotal(enriched.length)
    }
    setLoading(false)
  }

  const filtered = users.filter((u) => !search || u.email.includes(search) || (u.display_name && u.display_name.includes(search)))

  async function toggleAdmin() {
    if (!toggleAdminId || processing) return
    setProcessing(true)
    const user = toggleAdminId
    const { error } = await supabase.from('profiles').update({ is_admin: !user.is_admin }).eq('id', user.id)
    if (error) { addToast('操作失败: ' + error.message, 'error'); setProcessing(false); return }
    addToast(user.is_admin ? '已取消管理员' : '已设为管理员')
    setToggleAdminId(null)
    setProcessing(false)
    loadUsers()
  }

  async function toggleDisable() {
    if (!toggleDisableId || processing) return
    setProcessing(true)
    const user = toggleDisableId
    const { error } = await supabase.from('profiles').update({ is_disabled: !user.is_disabled }).eq('id', user.id)
    if (error) { addToast('操作失败: ' + error.message, 'error'); setProcessing(false); return }
    addToast(user.is_disabled ? '已启用' : '已禁用')
    setToggleDisableId(null)
    setProcessing(false)
    loadUsers()
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-800 mb-6" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>用户管理</h2>
      <div className="mb-4">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="搜索邮箱或昵称..." className="h-9 bg-white rounded-lg px-3 text-sm border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 w-56" />
      </div>
      {loading ? (
        <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" /></div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b">
              <tr>
                {['昵称', '邮箱', '角色', '申请数', '状态', '操作'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-slate-600" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                  <td className="px-4 py-3 font-medium text-slate-800" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{u.display_name || '-'}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{u.email}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${u.is_admin ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-500'}`} style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                      {u.is_admin ? '管理员' : '普通用户'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{u.app_count}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${u.is_disabled ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`} style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                      {u.is_disabled ? '已禁用' : '正常'}
                    </span>
                  </td>
                  <td className="px-4 py-3 flex gap-2">
                    <button onClick={() => setToggleAdminId(u)} disabled={processing} className="text-indigo-600 hover:text-indigo-800 text-xs disabled:opacity-30" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                      {u.is_admin ? '取消管理' : '设为管理'}
                    </button>
                    <button onClick={() => setToggleDisableId(u)} disabled={processing} className="text-rose-600 hover:text-rose-800 text-xs disabled:opacity-30" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                      {u.is_disabled ? '启用' : '禁用'}
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400 text-sm" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>暂无数据</td></tr>}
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

      <Modal
        open={!!toggleAdminId}
        onClose={() => { if (!processing) setToggleAdminId(null) }}
        title={toggleAdminId?.is_admin ? '取消管理员' : '设为管理员'}
        onConfirm={toggleAdmin}
        confirmText={processing ? '处理中...' : '确认'}
        confirmDisabled={processing}
      >
        <p className="text-sm text-slate-600" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
          {toggleAdminId?.is_admin
            ? `确定要取消 ${toggleAdminId?.display_name || toggleAdminId?.email} 的管理员权限吗？`
            : `确定要将 ${toggleAdminId?.display_name || toggleAdminId?.email} 设为管理员吗？`}
        </p>
      </Modal>

      <Modal
        open={!!toggleDisableId}
        onClose={() => { if (!processing) setToggleDisableId(null) }}
        title={toggleDisableId?.is_disabled ? '启用用户' : '禁用用户'}
        onConfirm={toggleDisable}
        confirmText={processing ? '处理中...' : '确认'}
        confirmDisabled={processing}
        danger={!toggleDisableId?.is_disabled}
      >
        <p className="text-sm text-slate-600" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
          {toggleDisableId?.is_disabled
            ? `确定要启用 ${toggleDisableId?.display_name || toggleDisableId?.email} 吗？启用后用户可以正常登录使用。`
            : `确定要禁用 ${toggleDisableId?.display_name || toggleDisableId?.email} 吗？禁用后该用户将无法登录系统。`}
        </p>
      </Modal>
    </div>
  )
}
