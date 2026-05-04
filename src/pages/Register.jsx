import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { validate, rateLimit } from '../lib/security'

export default function Register() {
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, hints: [] })

  function checkPasswordStrength(pwd) {
    let score = 0
    const hints = []
    
    if (pwd.length >= 8) score++
    else hints.push('至少8位')
    
    if (pwd.length >= 12) score++
    
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score++
    else if (!/[a-z]/.test(pwd) || !/[A-Z]/.test(pwd)) hints.push('大小写混合')
    
    if (/[0-9]/.test(pwd)) score++
    else hints.push('包含数字')
    
    if (/[!@#$%^&*(),.?":{}|<>]/.test(pwd)) score++
    else hints.push('包含特殊字符')
    
    setPasswordStrength({ score, hints })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    const usernameResult = validate.username(username)
    if (!usernameResult.valid) {
      setError(usernameResult.error)
      return
    }

    const emailResult = validate.email(email)
    if (!emailResult.valid) {
      setError(emailResult.error)
      return
    }

    const passwordResult = validate.password(password)
    if (!passwordResult.valid) {
      setError(passwordResult.error)
      return
    }

    if (password !== confirmPassword) {
      setError('两次输入的密码不一致')
      return
    }

    const rateKey = `register_${emailResult.value}`
    const rateCheck = rateLimit.check(rateKey)
    if (!rateCheck.allowed) {
      const waitMin = Math.ceil(rateCheck.waitMs / 60000)
      setError(`操作过于频繁，请${waitMin}分钟后再试`)
      return
    }

    setLoading(true)
    const { data, error: signUpError } = await signUp(emailResult.value, passwordResult.value, usernameResult.value)
    setLoading(false)

    if (signUpError) {
      rateLimit.check(rateKey)
      if (signUpError.message === 'User already registered') {
        setError('该邮箱已被注册')
      } else if (signUpError.message.includes('Password')) {
        setError('密码不符合安全要求')
      } else {
        setError('注册失败，请稍后重试')
      }
    } else {
      rateLimit.reset(rateKey)
      setSuccess('注册成功！请查看邮箱确认链接。')
    }
  }

  const getStrengthColor = () => {
    if (passwordStrength.score <= 1) return 'bg-red-500'
    if (passwordStrength.score <= 2) return 'bg-orange-500'
    if (passwordStrength.score <= 3) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  const getStrengthText = () => {
    if (passwordStrength.score <= 1) return '弱'
    if (passwordStrength.score <= 2) return '一般'
    if (passwordStrength.score <= 3) return '较强'
    return '强'
  }

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-margin-side">
      <div className="bg-surface-container-lowest rounded-[32px] p-8 w-full max-w-sm shadow-[0_4px_20px_rgba(74,50,31,0.06)]">
        <div className="text-center mb-8">
          <h1 className="font-['Plus_Jakarta_Sans'] text-[24px] font-semibold text-on-surface mb-2">
            创建账号
          </h1>
          <p className="font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface-variant">
            加入 Paws &amp; Home 大家庭
          </p>
        </div>

        {error && (
          <div className="bg-error-container text-on-error-container px-4 py-3 rounded-xl mb-4 font-['Plus_Jakarta_Sans'] text-[13px]">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-secondary-container text-on-secondary-container px-4 py-3 rounded-xl mb-4 font-['Plus_Jakarta_Sans'] text-[13px] flex flex-col gap-3">
            {success}
            <Link to="/login" className="h-[40px] bg-secondary text-on-secondary rounded-full font-['Plus_Jakarta_Sans'] text-[13px] font-semibold flex items-center justify-center hover:opacity-90 active:scale-[0.98] transition-all">
              立即登录
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="font-['Plus_Jakarta_Sans'] text-[13px] font-semibold text-on-surface-variant">
              用户名
            </label>
            <input
              type="text"
              required
              maxLength={20}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full h-[48px] bg-surface-container rounded-xl px-4 font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface border-none outline-none focus:ring-1.5 focus:ring-primary-container transition-all"
              placeholder="你的昵称（2-20字符）"
              autoComplete="username"
            />
          </div>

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
              onChange={(e) => { setPassword(e.target.value); checkPasswordStrength(e.target.value) }}
              className="w-full h-[48px] bg-surface-container rounded-xl px-4 font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface border-none outline-none focus:ring-1.5 focus:ring-primary-container transition-all"
              placeholder="至少8位，包含字母和数字"
              autoComplete="new-password"
            />
            {password && (
              <div className="flex items-center gap-2 mt-1">
                <div className="flex-1 h-1.5 bg-surface-container-high rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all ${getStrengthColor()}`} 
                    style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-on-surface-variant">{getStrengthText()}</span>
              </div>
            )}
            {password && passwordStrength.hints.length > 0 && (
              <p className="text-xs text-on-surface-variant mt-1">
                建议：{passwordStrength.hints.join('、')}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-['Plus_Jakarta_Sans'] text-[13px] font-semibold text-on-surface-variant">
              确认密码
            </label>
            <input
              type="password"
              required
              maxLength={128}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full h-[48px] bg-surface-container rounded-xl px-4 font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface border-none outline-none focus:ring-1.5 focus:ring-primary-container transition-all"
              placeholder="再次输入密码"
              autoComplete="new-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-[56px] bg-primary text-on-primary rounded-full font-['Plus_Jakarta_Sans'] text-[20px] font-semibold flex items-center justify-center hover:opacity-90 active:scale-[0.98] transition-all shadow-[0_4px_20px_rgba(155,69,0,0.2)] mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? '注册中...' : '注册'}
          </button>
        </form>

        <p className="text-center mt-6 font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface-variant">
          已有账号？{' '}
          <Link to="/login" className="text-primary font-semibold hover:underline">
            立即登录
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
