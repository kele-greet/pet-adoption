import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

const STEPS = ['个人信息', '领养意向', '确认提交']

export default function AdoptionApplication() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [pet, setPet] = useState(null)
  const [currentStep, setCurrentStep] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [notAvailable, setNotAvailable] = useState(null)
  const [alreadyApplied, setAlreadyApplied] = useState(false)
  const [fetchError, setFetchError] = useState(false)

  const [form, setForm] = useState({
    applicant_name: '',
    phone: '',
    email: '',
    age: '',
    occupation: '',
    address: '',
    housing_type: '',
    has_other_pets: false,
    experience: '',
    family_consent: '',
    budget: '',
    reason: '',
    accept_visits: true,
    agree_terms: false,
  })

  useEffect(() => {
    if (!user) {
      navigate('/login', { state: { from: `/adopt/${id}` } })
      return
    }
    fetchPet()
  }, [id, user])

  async function fetchPet() {
    setFetchError(false)
    const { data, error } = await supabase
      .from('pets')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('获取宠物信息失败:', error.message)
      setFetchError(true)
      return
    }

    if (data) {
      setPet(data)
      if (data.status !== 'available') {
        setNotAvailable(true)
        return
      }
      setNotAvailable(false)
    }

    const { data: existingApps, error: appError } = await supabase
      .from('adoption_applications')
      .select('id, status')
      .eq('user_id', user.id)
      .eq('pet_id', id)
      .in('status', ['pending', 'approved'])

    if (appError) {
      console.error('检查申请状态失败:', appError.message)
    }

    if (existingApps && existingApps.length > 0) {
      setAlreadyApplied(true)
    }
  }

  const updateForm = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }))
    }
  }

  const validateStep1 = () => {
    const errs = {}
    if (!form.applicant_name.trim()) errs.applicant_name = '请输入真实姓名'
    if (!form.phone.trim()) errs.phone = '请输入手机号'
    if (!/^1[3-9]\d{9}$/.test(form.phone)) errs.phone = '请输入正确的手机号'
    if (!form.email.trim()) errs.email = '请输入邮箱'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = '请输入正确的邮箱'
    if (!form.address.trim()) errs.address = '请输入居住地址'
    if (!form.housing_type) errs.housing_type = '请选择住房类型'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const validateStep2 = () => {
    const errs = {}
    if (!form.experience) errs.experience = '请选择养宠经验'
    if (!form.family_consent) errs.family_consent = '请选择家人是否同意'
    if (!form.reason.trim()) errs.reason = '请填写领养理由'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const nextStep = () => {
    if (currentStep === 0 && !validateStep1()) return
    if (currentStep === 1 && !validateStep2()) return
    setCurrentStep((s) => s + 1)
  }

  const prevStep = () => {
    setCurrentStep((s) => s - 1)
  }

  const handleSubmit = async () => {
    if (!form.agree_terms) {
      setErrors({ agree_terms: '请同意领养协议条款' })
      return
    }

    const { data: petCheck } = await supabase.from('pets').select('status').eq('id', id).single()
    if (!petCheck || petCheck.status !== 'available') {
      alert('该宠物已被领养或已下架，无法提交申请')
      navigate(`/pet/${id}`)
      return
    }

    const { data: dupCheck } = await supabase
      .from('adoption_applications')
      .select('id')
      .eq('user_id', user.id)
      .eq('pet_id', id)
      .in('status', ['pending', 'approved'])

    if (dupCheck && dupCheck.length > 0) {
      alert('您已经提交过该宠物的领养申请，请勿重复申请')
      navigate('/profile')
      return
    }

    setLoading(true)
    const { error: insertError } = await supabase.from('adoption_applications').insert({
      user_id: user.id,
      pet_id: id,
      applicant_name: form.applicant_name,
      phone: form.phone,
      email: form.email,
      address: `${form.address} | 住房: ${form.housing_type}`,
      housing_type: form.housing_type,
      has_other_pets: form.has_other_pets,
      applicant_age: form.age,
      applicant_occupation: form.occupation,
      experience: `经验: ${form.experience}, 家人同意: ${form.family_consent}, 预算: ${form.budget}`,
      reason: form.reason,
    })

    if (insertError) {
      setLoading(false)
      console.error('提交失败:', insertError.message)
      alert('提交失败: ' + insertError.message)
      return
    }

    await supabase.from('pets').update({ status: 'pending' }).eq('id', id).eq('status', 'available')

    setLoading(false)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="bg-surface-container-lowest rounded-[32px] p-8 w-full max-w-sm flex flex-col items-center text-center shadow-[0_4px_20px_rgba(74,50,31,0.04)] relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-40 bg-primary-container/20 blur-3xl rounded-full pointer-events-none" />
          <div className="w-32 h-32 mb-6 relative">
            <div className="w-full h-full rounded-full bg-secondary flex items-center justify-center border-4 border-surface-container-lowest shadow-lg relative z-10">
              <span className="material-symbols-outlined text-on-secondary text-5xl">favorite</span>
            </div>
            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-secondary rounded-full flex items-center justify-center border-4 border-surface-container-lowest z-20">
              <span className="material-symbols-outlined text-on-secondary text-[20px]">check</span>
            </div>
          </div>
          <h3 className="font-['Plus_Jakarta_Sans'] text-[24px] font-semibold text-on-surface mb-2 relative z-10">
            申请已提交！
          </h3>
          <p className="font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface-variant mb-8 px-4 relative z-10">
            感谢您的爱心。我们将会尽快审核您的申请并与您联系。
          </p>
          <button
            onClick={() => navigate('/profile')}
            className="w-full h-[48px] rounded-full bg-secondary-container text-on-secondary-container font-['Plus_Jakarta_Sans'] text-[20px] font-semibold flex items-center justify-center hover:opacity-90 active:scale-[0.98] transition-all relative z-10"
          >
            查看进度
          </button>
          <button
            onClick={() => navigate('/')}
            className="w-full h-[48px] mt-2 rounded-full bg-transparent text-primary font-['Plus_Jakarta_Sans'] text-[13px] font-semibold flex items-center justify-center hover:bg-primary-container/10 active:scale-[0.98] transition-all relative z-10"
          >
            返回首页
          </button>
        </div>
      </div>
    )
  }

  const inputClass = "w-full h-[48px] bg-surface-container rounded-xl px-4 font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface placeholder:text-tertiary-container border-none outline-none focus:ring-1.5 focus:ring-primary-container transition-all"
  const labelClass = "font-['Plus_Jakarta_Sans'] text-[13px] font-semibold tracking-[0.01em] text-on-surface-variant"
  const errorClass = "font-['Plus_Jakarta_Sans'] text-[11px] text-error mt-1"

  return (
    <div className="min-h-screen bg-background font-['Plus_Jakarta_Sans'] text-[15px] pb-32">
      <header className="flex items-center justify-between px-margin-side py-4 bg-surface/80 backdrop-blur-md sticky top-0 z-50">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-surface-variant transition-colors"
        >
          <span className="material-symbols-outlined text-on-surface">arrow_back</span>
        </button>
        <h1 className="font-['Plus_Jakarta_Sans'] text-[20px] font-semibold text-on-surface">领养申请</h1>
        <div className="w-10 h-10" />
      </header>

      {notAvailable === null && !fetchError && (
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      )}

      {fetchError && (
        <div className="min-h-[60vh] flex items-center justify-center px-margin-side">
          <div className="bg-surface-container-lowest rounded-[32px] p-8 w-full max-w-sm flex flex-col items-center text-center shadow-[0_4px_20px_rgba(74,50,31,0.04)] relative overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-40 bg-error-container/20 blur-3xl rounded-full pointer-events-none" />
            <div className="w-32 h-32 mb-6 relative">
              <div className="w-full h-full rounded-full bg-error-container flex items-center justify-center border-4 border-surface-container-lowest shadow-lg relative z-10">
                <span className="material-symbols-outlined text-on-error-container text-5xl">cloud_off</span>
              </div>
            </div>
            <h3 className="font-['Plus_Jakarta_Sans'] text-[24px] font-semibold text-on-surface mb-2 relative z-10">加载失败</h3>
            <p className="font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface-variant mb-8 px-4 relative z-10">
              获取宠物信息失败，请检查网络后重试。
            </p>
            <button
              onClick={fetchPet}
              className="w-full h-[48px] rounded-full bg-primary-container text-on-primary-container font-['Plus_Jakarta_Sans'] text-[20px] font-semibold flex items-center justify-center hover:opacity-90 active:scale-[0.98] transition-all relative z-10"
            >
              <span className="material-symbols-outlined text-[22px] mr-2">refresh</span>
              重新加载
            </button>
          </div>
        </div>
      )}

      {notAvailable === true && (
        <div className="min-h-[60vh] flex items-center justify-center px-margin-side">
          <div className="bg-surface-container-lowest rounded-[32px] p-8 w-full max-w-sm flex flex-col items-center text-center shadow-[0_4px_20px_rgba(74,50,31,0.04)] relative overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-40 bg-error-container/20 blur-3xl rounded-full pointer-events-none" />
            <div className="w-32 h-32 mb-6 relative">
              <div className="w-full h-full rounded-full bg-error-container flex items-center justify-center border-4 border-surface-container-lowest shadow-lg relative z-10">
                <span className="material-symbols-outlined text-on-error-container text-5xl">block</span>
              </div>
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-error rounded-full flex items-center justify-center border-4 border-surface-container-lowest z-20">
                <span className="material-symbols-outlined text-on-error text-[20px]">priority_high</span>
              </div>
            </div>
            <h3 className="font-['Plus_Jakarta_Sans'] text-[24px] font-semibold text-on-surface mb-2 relative z-10">无法申请</h3>
            <p className="font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface-variant mb-8 px-4 relative z-10">
              该宠物已被领养或已下架，暂时无法申请。去看看其他等待领养的小可爱吧！
            </p>
            <button
              onClick={() => navigate('/')}
              className="w-full h-[48px] rounded-full bg-primary-container text-on-primary-container font-['Plus_Jakarta_Sans'] text-[20px] font-semibold flex items-center justify-center hover:opacity-90 active:scale-[0.98] transition-all relative z-10"
            >
              浏览其他宠物
            </button>
            <button
              onClick={() => navigate(-1)}
              className="w-full h-[48px] mt-2 rounded-full bg-transparent text-primary font-['Plus_Jakarta_Sans'] text-[13px] font-semibold flex items-center justify-center hover:bg-primary-container/10 active:scale-[0.98] transition-all relative z-10"
            >
              返回上一页
            </button>
          </div>
        </div>
      )}

      {alreadyApplied && (
        <div className="min-h-[60vh] flex items-center justify-center px-margin-side">
          <div className="bg-surface-container-lowest rounded-[32px] p-8 w-full max-w-sm flex flex-col items-center text-center shadow-[0_4px_20px_rgba(74,50,31,0.04)] relative overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-40 bg-error-container/20 blur-3xl rounded-full pointer-events-none" />
            <div className="w-32 h-32 mb-6 relative">
              <div className="w-full h-full rounded-full bg-error-container flex items-center justify-center border-4 border-surface-container-lowest shadow-lg relative z-10">
                <span className="material-symbols-outlined text-on-error-container text-5xl">info</span>
              </div>
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-error rounded-full flex items-center justify-center border-4 border-surface-container-lowest z-20">
                <span className="material-symbols-outlined text-on-error text-[20px]">priority_high</span>
              </div>
            </div>
            <h3 className="font-['Plus_Jakarta_Sans'] text-[24px] font-semibold text-on-surface mb-2 relative z-10">请勿重复申请</h3>
            <p className="font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface-variant mb-8 px-4 relative z-10">
              您已经提交过该宠物的领养申请，请耐心等待审核结果。
            </p>
            <button
              onClick={() => navigate('/profile')}
              className="w-full h-[48px] rounded-full bg-primary-container text-on-primary-container font-['Plus_Jakarta_Sans'] text-[20px] font-semibold flex items-center justify-center hover:opacity-90 active:scale-[0.98] transition-all relative z-10"
            >
              查看我的申请
            </button>
            <button
              onClick={() => navigate(-1)}
              className="w-full h-[48px] mt-2 rounded-full bg-transparent text-primary font-['Plus_Jakarta_Sans'] text-[13px] font-semibold flex items-center justify-center hover:bg-primary-container/10 active:scale-[0.98] transition-all relative z-10"
            >
              返回上一页
            </button>
          </div>
        </div>
      )}

      {notAvailable === false && !alreadyApplied && (
      <>
      <main className="px-margin-side pt-6">
        <div className="mb-8">
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-surface-variant rounded-full z-0" />
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-primary-container rounded-full z-0 transition-all duration-500"
              style={{ width: `${(currentStep / (STEPS.length - 1)) * 100}%` }}
            />
            {STEPS.map((label, idx) => (
              <div key={idx} className="relative z-10 flex flex-col items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-['Plus_Jakarta_Sans'] text-[13px] font-semibold ${
                    idx <= currentStep
                      ? 'bg-primary-container text-surface-container-lowest shadow-[0_4px_20px_rgba(74,50,31,0.08)]'
                      : 'bg-surface-container-high text-on-surface-variant'
                  }`}
                >
                  {idx < currentStep ? (
                    <span className="material-symbols-outlined text-[18px]">check</span>
                  ) : (
                    idx + 1
                  )}
                </div>
                <span className={`font-['Plus_Jakarta_Sans'] text-[11px] font-medium font-semibold ${
                  idx <= currentStep ? 'text-primary-container' : 'text-on-surface-variant'
                }`}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {currentStep === 0 && (
          <section className="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_4px_20px_rgba(74,50,31,0.04)] mb-section-padding">
            <h2 className="font-['Plus_Jakarta_Sans'] text-[20px] font-semibold text-on-surface mb-6">基本信息</h2>
            <div className="flex flex-col gap-stack-gap">
              <div className="flex flex-col gap-2">
                <label className={labelClass}>真实姓名</label>
                <input
                  className={inputClass}
                  placeholder="请输入您的真实姓名"
                  value={form.applicant_name}
                  onChange={(e) => updateForm('applicant_name', e.target.value)}
                />
                {errors.applicant_name && <span className={errorClass}>{errors.applicant_name}</span>}
              </div>

              <div className="flex flex-col gap-2">
                <label className={labelClass}>手机号</label>
                <input
                  className={inputClass}
                  placeholder="请输入手机号"
                  value={form.phone}
                  onChange={(e) => updateForm('phone', e.target.value)}
                />
                {errors.phone && <span className={errorClass}>{errors.phone}</span>}
              </div>

              <div className="flex flex-col gap-2">
                <label className={labelClass}>邮箱</label>
                <input
                  className={inputClass}
                  placeholder="请输入邮箱"
                  value={form.email}
                  onChange={(e) => updateForm('email', e.target.value)}
                />
                {errors.email && <span className={errorClass}>{errors.email}</span>}
              </div>

              <div className="grid grid-cols-2 gap-inline-gap">
                <div className="flex flex-col gap-2">
                  <label className={labelClass}>年龄</label>
                  <input
                    className={inputClass}
                    placeholder="例如: 28"
                    type="number"
                    value={form.age}
                    onChange={(e) => updateForm('age', e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className={labelClass}>职业</label>
                  <input
                    className={inputClass}
                    placeholder="例如: 设计师"
                    value={form.occupation}
                    onChange={(e) => updateForm('occupation', e.target.value)}
                  />
                </div>
              </div>

              <div className="h-px bg-surface-variant my-2" />

              <div className="flex flex-col gap-2">
                <label className={labelClass}>居住地址</label>
                <input
                  className={inputClass}
                  placeholder="详细地址 (街道、小区、门牌号)"
                  value={form.address}
                  onChange={(e) => updateForm('address', e.target.value)}
                />
                {errors.address && <span className={errorClass}>{errors.address}</span>}
              </div>

              <div className="flex flex-col gap-3 mt-2">
                <label className={labelClass}>住房类型</label>
                <div className="flex flex-wrap gap-inline-gap">
                  {['自有房', '整租', '合租'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => updateForm('housing_type', form.housing_type === type ? '' : type)}
                      className={`h-8 px-4 rounded-full font-['Plus_Jakarta_Sans'] text-[13px] font-semibold transition-all active:scale-95 ${
                        form.housing_type === type
                          ? 'bg-primary-container text-surface-container-lowest shadow-sm'
                          : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high border border-transparent'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
                {errors.housing_type && <span className={errorClass}>{errors.housing_type}</span>}
                {form.housing_type === '合租' && (
                  <p className="font-['Plus_Jakarta_Sans'] text-[11px] font-medium text-tertiary mt-1">
                    <span className="material-symbols-outlined text-[14px] align-middle mr-1">info</span>
                    温馨提示：合租需提供室友同意养宠的证明。
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between py-2">
                <label className={labelClass}>家中是否有其他宠物</label>
                <div className="relative inline-block w-12 mr-2 align-middle select-none">
                  <input
                    checked={form.has_other_pets}
                    onChange={(e) => updateForm('has_other_pets', e.target.checked)}
                    className="absolute block w-6 h-6 rounded-full bg-surface-container-lowest border-4 border-surface-container-high appearance-none cursor-pointer z-10 transition-transform duration-200 checked:translate-x-6 checked:border-primary-container"
                    type="checkbox"
                  />
                  <label className="block overflow-hidden h-6 rounded-full bg-surface-container-high cursor-pointer" />
                </div>
              </div>
            </div>
          </section>
        )}

        {currentStep === 1 && (
          <section className="bg-surface-container-lowest rounded-xl p-5 shadow-[0_4px_20px_rgba(74,50,31,0.04)] flex flex-col gap-6">
            <h2 className="font-['Plus_Jakarta_Sans'] text-[20px] font-semibold text-on-surface border-b border-surface-container-high pb-3">
              领养意向
            </h2>

            <div className="flex flex-col gap-3">
              <label className={labelClass}>宠物照顾经验</label>
              <div className="flex flex-wrap gap-inline-gap">
                {['有，当前正在养宠', '有过，以前养过', '没有经验'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => updateForm('experience', form.experience === opt ? '' : opt)}
                    className={`h-[32px] px-[16px] rounded-full font-['Plus_Jakarta_Sans'] text-[13px] font-semibold flex items-center justify-center transition-all active:scale-95 ${
                      form.experience === opt
                        ? 'bg-primary-container text-on-primary-container'
                        : 'bg-surface-container-high text-on-surface-variant'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {errors.experience && <span className={errorClass}>{errors.experience}</span>}
            </div>

            <div className="flex flex-col gap-3">
              <label className={labelClass}>家人/室友是否同意</label>
              <div className="flex flex-wrap gap-inline-gap">
                {['同意，全家支持', '还没商量', '我一个人住'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => updateForm('family_consent', form.family_consent === opt ? '' : opt)}
                    className={`h-[32px] px-[16px] rounded-full font-['Plus_Jakarta_Sans'] text-[13px] font-semibold flex items-center justify-center transition-all active:scale-95 ${
                      form.family_consent === opt
                        ? 'bg-primary-container text-on-primary-container'
                        : 'bg-surface-container-high text-on-surface-variant'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {errors.family_consent && <span className={errorClass}>{errors.family_consent}</span>}
            </div>

            <div className="flex flex-col gap-3">
              <label className={labelClass}>每月预算</label>
              <div className="relative">
                <select
                  className={`${inputClass} appearance-none pr-10`}
                  value={form.budget}
                  onChange={(e) => updateForm('budget', e.target.value)}
                >
                  <option value="">选择预算范围</option>
                  <option value="500元以下">500元以下</option>
                  <option value="500-1000元">500-1000元</option>
                  <option value="1000-2000元">1000-2000元</option>
                  <option value="2000元以上">2000元以上</option>
                </select>
                <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">
                  expand_more
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between py-2 border-t border-surface-container-high">
              <div className="flex flex-col">
                <span className={labelClass}>是否接受领养后回访</span>
                <span className="font-['Plus_Jakarta_Sans'] text-[11px] font-medium text-on-surface-variant">
                  我们会不定期回访确保顺利过渡
                </span>
              </div>
              <div className="relative inline-block w-12 mr-2 align-middle select-none">
                <input
                  checked={form.accept_visits}
                  onChange={(e) => updateForm('accept_visits', e.target.checked)}
                  className="absolute block w-6 h-6 rounded-full bg-surface-container-lowest border-4 border-surface-container-high appearance-none cursor-pointer z-10 transition-transform duration-200 checked:translate-x-6 checked:border-primary-container"
                  type="checkbox"
                />
                <label className="block overflow-hidden h-6 rounded-full bg-surface-container-high cursor-pointer" />
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <label className={labelClass}>领养理由</label>
              <textarea
                className="w-full min-h-[120px] bg-surface-container-high rounded-lg p-4 outline-none focus:ring-2 focus:ring-primary-container border-none font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface resize-none placeholder:text-on-surface-variant"
                placeholder="告诉我们您想领养的理由..."
                value={form.reason}
                onChange={(e) => updateForm('reason', e.target.value)}
              />
              {errors.reason && <span className={errorClass}>{errors.reason}</span>}
            </div>
          </section>
        )}

        {currentStep === 2 && (
          <section className="bg-surface-container-lowest rounded-xl p-5 shadow-[0_4px_20px_rgba(74,50,31,0.04)] flex flex-col gap-6 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-secondary-container/30 blur-3xl rounded-full pointer-events-none" />
            <h2 className="font-['Plus_Jakarta_Sans'] text-[20px] font-semibold text-on-surface border-b border-surface-container-high pb-3 z-10">
              确认信息
            </h2>

            {pet && (
              <div className="bg-surface-bright rounded-lg p-4 border border-surface-container flex gap-4 items-center z-10">
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-surface-container-high shrink-0">
                  <img className="w-full h-full object-cover" src={pet.image_url} alt={pet.name} />
                </div>
                <div className="flex flex-col">
                  <span className="font-['Plus_Jakarta_Sans'] text-[20px] font-semibold text-on-surface">
                    {pet.name}
                  </span>
                  <span className="font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface-variant">
                    {pet.breed} · {pet.age}
                  </span>
                </div>
              </div>
            )}

            <div className="z-10 space-y-2 text-on-surface-variant">
              <p><strong>姓名:</strong> {form.applicant_name}</p>
              <p><strong>手机:</strong> {form.phone}</p>
              <p><strong>邮箱:</strong> {form.email}</p>
              <p><strong>地址:</strong> {form.address}</p>
              <p><strong>住房:</strong> {form.housing_type}</p>
            </div>

            <label className="flex items-start gap-3 cursor-pointer group z-10">
              <div className="relative flex items-center justify-center w-6 h-6 mt-0.5">
                <input
                  checked={form.agree_terms}
                  onChange={(e) => updateForm('agree_terms', e.target.checked)}
                  className="peer sr-only"
                  type="checkbox"
                />
                <div className="w-5 h-5 rounded-full border-2 border-on-surface-variant peer-checked:bg-primary peer-checked:border-primary flex items-center justify-center transition-all">
                  <span className="material-symbols-outlined text-[14px] text-on-primary opacity-0 peer-checked:opacity-100 transition-opacity">
                    check
                  </span>
                </div>
              </div>
              <span className="font-['Plus_Jakarta_Sans'] text-[15px] text-on-surface-variant leading-tight pt-1">
                我确认以上信息真实准确，同意
                <a className="text-primary hover:underline" href="#">领养协议条款</a>
              </span>
            </label>
            {errors.agree_terms && <span className={errorClass}>{errors.agree_terms}</span>}
          </section>
        )}
      </main>

      <div className="fixed bottom-0 left-0 w-full bg-surface-container-lowest/90 backdrop-blur-lg border-t border-surface-variant p-4 pb-8 z-50 shadow-[0_-8px_30px_rgba(74,50,31,0.04)]">
        <div className="max-w-md mx-auto flex gap-4">
          {currentStep > 0 && (
            <button
              onClick={prevStep}
              className="flex-1 h-[56px] rounded-full border border-outline text-on-surface font-['Plus_Jakarta_Sans'] text-[20px] font-semibold flex items-center justify-center active:scale-[0.98] transition-all"
            >
              上一步
            </button>
          )}
          {currentStep < STEPS.length - 1 ? (
            <button
              onClick={nextStep}
              className="flex-1 h-[56px] bg-primary-container text-surface-container-lowest font-['Plus_Jakarta_Sans'] text-[20px] font-semibold rounded-full flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-[0_4px_20px_rgba(255,140,66,0.3)]"
            >
              下一步
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 h-[56px] bg-primary text-on-primary font-['Plus_Jakarta_Sans'] text-[20px] font-semibold rounded-full flex items-center justify-center active:scale-[0.98] transition-all shadow-[0_4px_20px_rgba(155,69,0,0.2)]"
            >
              {loading ? '提交中...' : '确认提交'}
            </button>
          )}
        </div>
      </div>
      </>
      )}
    </div>
  )
}
