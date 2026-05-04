import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { validate, rateLimit } from '../lib/security'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [locked, setLocked] = useState({ isLocked: false, waitMs: 0 })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const emailResult = validate.email(email)
    if (!emailResult.valid) {
      setError(emailResult.error)
      return
    }

    const rateKey = `login_${emailResult.value}`
    const rateCheck = rateLimit.check(rateKey)
    if (!rateCheck.allowed) {
      setLocked({ isLocked: true, waitMs: rateCheck.waitMs })
      const waitMin = Math.ceil(rateCheck.waitMs / 60000)
      setError(`登录尝试过多，请${waitMin}分钟后再试`)
      return
    }

    setLoading(true)
    const { error: signInError } = await signIn(emailResult.value, password)
    setLoading(false)

    if (signInError) {
      if (signInError.message === 'Invalid login credentials') {
        setError('邮箱或密码错误')
      } else {
        setError('登录失败，请稍后重试')
      }
    } else {
      rateLimit.reset(rateKey)
      navigate(from, { replace: true })
    }
  }

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-margin-side">
      <div className="bg-surface-container-lowest rounded-[32px] p-8 w-full max-w-sm shadow-[0_4px_20px_rgba(74,50,31,0.06)]">
        <div className="text-center mb-8">
          <h1 className="font-['Plus_Jakarta_Sans'] text-[24px] font-semibold text-on-surface mb-2">
            欢迎回来
          </h1>
          <p className="font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface-variant">
            登录 Paws &amp; Home
          </p>
        </div>

        {error && (
          <div className="bg-error-container text-on-error-container px-4 py-3 rounded-xl mb-4 font-['Plus_Jakarta_Sans'] text-[13px]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="font-['Plus_Jakarta_Sans'] text-[13px] font-semibold text-on-surface-variant">
              邮箱
            </label>
            <input
              type="email"
              required
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-[48px] bg-surface-container rounded-xl px-4 font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface border-none outline-none focus:ring-1.5 focus:ring-primary-container transition-all"
              placeholder="your@email.com"
              autoComplete="email"
              disabled={locked.isLocked}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-['Plus_Jakarta_Sans'] text-[13px] font-semibold text-on-surface-variant">
              密码
            </label>
            <input
              type="password"
              required
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-[48px] bg-surface-container rounded-xl px-4 font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface border-none outline-none focus:ring-1.5 focus:ring-primary-container transition-all"
              placeholder="输入密码"
              autoComplete="current-password"
              disabled={locked.isLocked}
            />
          </div>

          <button
            type="submit"
            disabled={loading || locked.isLocked}
            className="w-full h-[56px] bg-primary text-on-primary rounded-full font-['Plus_Jakarta_Sans'] text-[20px] font-semibold flex items-center justify-center hover:opacity-90 active:scale-[0.98] transition-all shadow-[0_4px_20px_rgba(155,69,0,0.2)] mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? '登录中...' : locked.isLocked ? '已锁定' : '登录'}
          </button>
        </form>

        <button
          onClick={() => alert('请前往 Supabase 控制台: Authentication → Users 重置密码')}
          className="block text-center mt-3 text-primary font-['Plus_Jakarta_Sans'] text-[13px] hover:underline w-full"
        >
          忘记密码？
        </button>

        <p className="text-center mt-6 font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface-variant">
          还没有账号？{' '}
          <Link to="/register" className="text-primary font-semibold hover:underline">
            立即注册
          </Link>
        </p>

        <Link
          to="/"
          className="block text-center mt-4 text-outline font-['Plus_Jakarta_Sans'] text-[13px] hover:text-primary transition-colors"
        >
          返回首页
        </Link>
      </div>
    </div>
  )
}
