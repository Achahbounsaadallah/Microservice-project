import { useEffect, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { DEMO_ACCOUNT } from '../api/auth.js'
import AuthShell from '../components/layout/AuthShell.jsx'
import Icon from '../components/ui/Icon.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'
import { isValidEmail } from '../utils/format.js'
import { safeInternalRedirect } from '../utils/navigation.js'

function PasswordField({ id, name = 'password', label, value, onChange, placeholder, error, autoComplete }) {
  const { t } = useLanguage()
  const [visible, setVisible] = useState(false)

  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <div className={`input-shell ${error ? 'has-error' : ''}`}>
        <Icon name="lock" size={18} className="input-shell__icon" />
        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          dir="ltr"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          required
        />
        <button
          type="button"
          className="input-shell__action"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? t('auth.hidePassword') : t('auth.showPassword')}
          aria-pressed={visible}
        >
          <Icon name={visible ? 'eyeOff' : 'eye'} size={18} />
        </button>
      </div>
      {error && (
        <p className="form-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}

export default function LoginPage() {
  const { t, language } = useLanguage()
  const { login, isAuthenticated, demoMode } = useAuth()
  const [searchParams] = useSearchParams()
  const redirect = safeInternalRedirect(searchParams.get('redirect'), '/')
  const reason = searchParams.get('reason')

  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    document.title = `${t('auth.loginSubmit')} — Dar Tabkha`
    document.documentElement.lang = language
  }, [t, language])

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
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting || !validate()) return

    setSubmitting(true)
    setFormError('')
    try {
      await login({ email: form.email, password: form.password })
    } catch (error) {
      if (error?.status === 0) {
        setFormError(t('error.network'))
      } else if (
        error?.status === 401 ||
        /invalid|incorrect|crédential|credential/i.test(error?.message || '')
      ) {
        setFormError(t('auth.loginError'))
      } else {
        setFormError(error?.message || t('auth.loginError'))
      }
    } finally {
      setSubmitting(false)
    }
  }

  const fillDemo = () => {
    setForm({ email: DEMO_ACCOUNT.email, password: DEMO_ACCOUNT.password })
    setErrors({})
    setFormError('')
  }

  return (
    <AuthShell
      eyebrow={t('auth.loginEyebrow')}
      title={t('auth.loginTitle')}
      lead={t('auth.loginLead')}
      demoMode={demoMode}
      footer={
        <p>
          {t('auth.noAccount')}{' '}
          <Link to={redirect === '/' ? '/inscription' : `/inscription?redirect=${encodeURIComponent(redirect)}`}>
            {t('auth.createAccount')}
          </Link>
        </p>
      }
    >
      {(reason === 'session-expired' || reason === 'login-required') && (
        <div className="form-notice" role="status">
          <Icon name="lock" size={17} />
          {reason === 'session-expired'
            ? t('error.sessionExpired')
            : t('error.loginRequired')}
        </div>
      )}

      {formError && (
        <div className="form-alert" role="alert">
          <Icon name="alert" size={18} />
          <span>{formError}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="login-email">{t('auth.email')}</label>
          <div className={`input-shell ${errors.email ? 'has-error' : ''}`}>
            <Icon name="mail" size={18} className="input-shell__icon" />
            <input
              id="login-email"
              name="email"
              type="email"
              value={form.email}
              onChange={updateField}
              placeholder={t('auth.emailPlaceholder')}
              autoComplete="email"
              dir="ltr"
              autoFocus
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
              required
            />
          </div>
          {errors.email && (
            <p className="form-error" id="login-email-error">
              {errors.email}
            </p>
          )}
        </div>

        <PasswordField
          id="login-password"
          label={t('auth.password')}
          value={form.password}
          onChange={updateField}
          placeholder={t('auth.passwordPlaceholder')}
          error={errors.password}
          autoComplete="current-password"
        />

        <button type="submit" className="btn btn--primary btn--large auth-submit" disabled={submitting}>
          {submitting ? (
            <>
              <span className="btn__spinner" aria-hidden="true" />
              {t('auth.loggingIn')}
            </>
          ) : (
            <>
              {t('auth.loginSubmit')}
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
        <div className="demo-card">
          <div className="demo-card__head">
            <span>{t('auth.demoTitle')}</span>
            <Icon name="sparkles" size={17} />
          </div>
          <p>{t('auth.demoText')}</p>
          <code>{t('auth.demoCreds')}</code>
          <button type="button" className="btn btn--ghost btn--small" onClick={fillDemo}>
            {t('auth.demoFill')}
          </button>
        </div>
      )}
    </AuthShell>
  )
}

export { PasswordField }
