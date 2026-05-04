import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

const AdminAuthContext = createContext({})

export function AdminAuthProvider({ children }) {
  const [adminUser, setAdminUser] = useState(null)
  const [adminLoading, setAdminLoading] = useState(true)

  const checkAdmin = useCallback(async (userId) => {
    const { data, error } = await supabase.rpc('is_admin_user')
    if (error || !data) {
      setAdminUser(null)
      return false
    }
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', userId).single()
    if (profile && profile.is_admin && !profile.is_disabled) {
      setAdminUser(profile)
      return true
    }
    setAdminUser(null)
    return false
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        checkAdmin(session.user.id).then(() => setAdminLoading(false))
      } else {
        setAdminLoading(false)
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        checkAdmin(session.user.id)
      } else {
        setAdminUser(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [checkAdmin])

  useEffect(() => {
    if (!adminUser) return

    const sub = supabase.channel('admin-self-sync')
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'profiles',
        filter: `id=eq.${adminUser.id}`,
      }, async (payload) => {
        const p = payload.new
        if (!p.is_admin || p.is_disabled) {
          setAdminUser(null)
        } else {
          setAdminUser(p)
        }
      })
      .subscribe()

    return () => supabase.removeChannel(sub)
  }, [adminUser])

  const adminSignIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error }

    const isAdmin = await checkAdmin(data.user.id)
    if (!isAdmin) {
      await supabase.auth.signOut()
      return { error: { message: '非管理员账号或账号已被禁用' } }
    }

    return { data }
  }

  const adminSignOut = async () => {
    const { error } = await supabase.auth.signOut()
    setAdminUser(null)
    return { error }
  }

  return (
    <AdminAuthContext.Provider value={{ adminUser, adminLoading, adminSignIn, adminSignOut, checkAdmin }}>
      {children}
    </AdminAuthContext.Provider>
  )
}

export function useAdminAuth() {
  return useContext(AdminAuthContext)
}
