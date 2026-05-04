export const sanitize = {
  text: (str) => {
    if (typeof str !== 'string') return ''
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .trim()
  },

  trim: (str) => {
    if (typeof str !== 'string') return ''
    return str.trim()
  },

  removeHtml: (str) => {
    if (typeof str !== 'string') return ''
    return str.replace(/<[^>]*>/g, '')
  },
}

export const validate = {
  email: (email) => {
    if (!email || typeof email !== 'string') return { valid: false, error: '请输入邮箱' }
    const trimmed = email.trim().toLowerCase()
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(trimmed)) return { valid: false, error: '请输入有效的邮箱地址' }
    if (trimmed.length > 254) return { valid: false, error: '邮箱地址过长' }
    return { valid: true, value: trimmed }
  },

  password: (password) => {
    if (!password || typeof password !== 'string') return { valid: false, error: '请输入密码' }
    if (password.length < 8) return { valid: false, error: '密码至少8位' }
    if (password.length > 128) return { valid: false, error: '密码过长' }
    if (!/[a-zA-Z]/.test(password)) return { valid: false, error: '密码需包含字母' }
    if (!/[0-9]/.test(password)) return { valid: false, error: '密码需包含数字' }
    return { valid: true, value: password }
  },

  username: (username) => {
    if (!username || typeof username !== 'string') return { valid: false, error: '请输入用户名' }
    const trimmed = username.trim()
    if (trimmed.length < 2) return { valid: false, error: '用户名至少2个字符' }
    if (trimmed.length > 20) return { valid: false, error: '用户名最多20个字符' }
    if (!/^[\u4e00-\u9fa5a-zA-Z0-9_]+$/.test(trimmed)) return { valid: false, error: '用户名只能包含中文、字母、数字和下划线' }
    return { valid: true, value: trimmed }
  },

  phone: (phone) => {
    if (!phone || typeof phone !== 'string') return { valid: false, error: '请输入手机号' }
    const trimmed = phone.trim()
    if (!/^1[3-9]\d{9}$/.test(trimmed)) return { valid: false, error: '请输入有效的手机号' }
    return { valid: true, value: trimmed }
  },

  url: (url) => {
    if (!url || typeof url !== 'string') return { valid: true, value: '' }
    const trimmed = url.trim()
    if (trimmed === '') return { valid: true, value: '' }
    try {
      const parsed = new URL(trimmed)
      if (!['http:', 'https:', 'data:', 'blob:'].includes(parsed.protocol)) {
        return { valid: false, error: '不支持的URL协议' }
      }
      return { valid: true, value: trimmed }
    } catch {
      if (trimmed.startsWith('/') || trimmed.startsWith('./')) {
        return { valid: true, value: trimmed }
      }
      return { valid: false, error: '无效的URL格式' }
    }
  },

  petName: (name) => {
    if (!name || typeof name !== 'string') return { valid: false, error: '请输入宠物名称' }
    const trimmed = name.trim()
    if (trimmed.length < 1) return { valid: false, error: '请输入宠物名称' }
    if (trimmed.length > 50) return { valid: false, error: '名称最多50个字符' }
    return { valid: true, value: trimmed }
  },

  description: (desc) => {
    if (!desc || typeof desc !== 'string') return { valid: true, value: '' }
    const trimmed = desc.trim()
    if (trimmed.length > 2000) return { valid: false, error: '描述最多2000个字符' }
    return { valid: true, value: trimmed }
  },
}

export const rateLimit = {
  attempts: {},
  maxAttempts: 5,
  windowMs: 15 * 60 * 1000,

  check: (key) => {
    const now = Date.now()
    const record = rateLimit.attempts[key]

    if (!record) {
      rateLimit.attempts[key] = { count: 1, firstAttempt: now }
      return { allowed: true, remaining: rateLimit.maxAttempts - 1 }
    }

    if (now - record.firstAttempt > rateLimit.windowMs) {
      rateLimit.attempts[key] = { count: 1, firstAttempt: now }
      return { allowed: true, remaining: rateLimit.maxAttempts - 1 }
    }

    if (record.count >= rateLimit.maxAttempts) {
      const waitMs = rateLimit.windowMs - (now - record.firstAttempt)
      return { allowed: false, remaining: 0, waitMs }
    }

    record.count++
    return { allowed: true, remaining: rateLimit.maxAttempts - record.count }
  },

  reset: (key) => {
    delete rateLimit.attempts[key]
  },
}

export const generateCSRFToken = () => {
  const array = new Uint8Array(32)
  crypto.getRandomValues(array)
  return Array.from(array, (b) => b.toString(16).padStart(2, '0')).join('')
}
