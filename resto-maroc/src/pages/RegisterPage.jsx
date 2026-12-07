import { useEffect, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import AuthShell from '../components/layout/AuthShell.jsx'
import Icon from '../components/ui/Icon.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'
import { isValidEmail } from '../utils/format.js'
import { safeInternalRedirect } from '../utils/navigation.js'
import { PasswordField } from './LoginPage.jsx'

export default function RegisterPage() {
  const { t } = useLanguage()
  const { register, isAuthenticated, demoMode } = useAuth()
  const [searchParams] = useSearchParams()
  const redirect = safeInternalRedirect(searchParams.get('redirect'), '/')

  const [form, setForm] = useState({ email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    document.title = `${t('auth.registerSubmit')} — Dar Tabkha`
  }, [t])

  if (isAuthenticated) {
    return <Navigate to={redirect} replace />
  }

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setFormError('')
  }

  const validate = () => {
    const nextErrors = {}
    if (!isValidEmail(form.email)) nextErrors.email = t('auth.errorEmail')
    if (form.password.length < 8) nextErrors.password = t('auth.errorPassword')
    if (form.password !== form.confirm) nextErrors.confirm = t('auth.errorConfirm')
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting || !validate()) return

    setSubmitting(true)
    setFormError('')
    try {
      await register({ email: form.email, password: form.password })
    } catch (error) {
      if (error?.status === 0) {
        setFormError(t('error.network'))
      } else if (/already|existe|registered/i.test(error?.message || '')) {
        setFormError(error.message)
      } else if (error?.status === 400 || error?.status === 422) {
        setFormError(t('auth.registerError'))
      } else {
        setFormError(error?.message || t('auth.registerError'))
      }
    } finally {
      setSubmitting(false)
    }
  }

  const loginPath =
    redirect === '/'
      ? '/connexion'
      : `/connexion?redirect=${encodeURIComponent(redirect)}`

  return (
    <AuthShell
      eyebrow={t('auth.registerEyebrow')}
      title={t('auth.registerTitle')}
      lead={t('auth.registerLead')}
      demoMode={demoMode}
      footer={
        <p>
          {t('auth.hasAccount')}{' '}
          <Link to={loginPath}>{t('auth.signIn')}</Link>
        </p>
      }
    >
      {formError && (
        <div className="form-alert" role="alert">
          <Icon name="alert" size={18} />
          <span>{formError}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="register-email">{t('auth.email')}</label>
          <div className={`input-shell ${errors.email ? 'has-error' : ''}`}>
            <Icon name="mail" size={18} className="input-shell__icon" />
            <input
              id="register-email"
              name="email"
              type="email"
              value={form.email}
              onChange={updateField}
              placeholder={t('auth.emailPlaceholder')}
              autoComplete="email"
              dir="ltr"
              autoFocus
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'register-email-error' : undefined}
              required
            />
          </div>
          {errors.email && (
            <p className="form-error" id="register-email-error">
              {errors.email}
            </p>
          )}
        </div>

        <PasswordField
          id="register-password"
          label={t('auth.password')}
          value={form.password}
          onChange={updateField}
          placeholder={t('auth.passwordPlaceholder')}
          error={errors.password}
          autoComplete="new-password"
        />

        <PasswordField
          id="register-confirm"
          name="confirm"
          label={t('auth.confirmPassword')}
          value={form.confirm}
          onChange={updateField}
          placeholder={t('auth.confirmPlaceholder')}
          error={errors.confirm}
          autoComplete="new-password"
        />

        <button type="submit" className="btn btn--primary btn--large auth-submit" disabled={submitting}>
          {submitting ? (
            <>
              <span className="btn__spinner" aria-hidden="true" />
              {t('auth.registering')}
            </>
          ) : (
            <>
              {t('auth.registerSubmit')}
              <Icon name="arrowRight" size={19} />
            </>
          )}
        </button>
      </form>

      <p className="auth-secure">
        <Icon name="lock" size={14} />
        {t('auth.secureNote')}
      </p>

      {demoMode && (
        <div className="demo-note">
          <Icon name="sparkles" size={16} />
          <span>{t('auth.demoText')}</span>
        </div>
      )}
    </AuthShell>
  )
}
