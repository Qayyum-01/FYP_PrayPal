import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth'
import { useBrandTransition } from '../context/brandTransition'
import { usePageTitle } from '../hooks/usePageTitle'
import { Icon } from '../components/Icon'
import { LiquidCursor } from '../components/LiquidCursor'
import { Wordmark } from '../components/Wordmark'
import authSujud from '../assets/auth-sujud.png'

const FORM_MARKS = ['#D6249F', '#EA580C', '#7B3FE4', '#E03131', '#8FC1F0']

const FIELDS = {
  login: ['email', 'password'],
  register: ['name', 'email', 'password', 'confirm'],
}

function validate(values, mode) {
  const errors = {}

  if (mode === 'register' && !values.name.trim()) {
    errors.name = 'Enter your name.'
  }

  if (!values.email.trim()) {
    errors.email = 'Enter your email address.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.'
  }

  if (!values.password) {
    errors.password = 'Enter your password.'
  } else if (mode === 'register' && values.password.length < 8) {
    errors.password = 'Use at least 8 characters.'
  }

  if (mode === 'register' && values.confirm !== values.password) {
    errors.confirm = 'The passwords do not match.'
  }

  return errors
}

function PasswordField({ id, name, label, value, onChange, onBlur, autoComplete, error, hint }) {
  const [visible, setVisible] = useState(false)
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined

  return (
    <div>
      <label htmlFor={id} className="pp-label">
        {label}
      </label>
      <div className="pp-password">
        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          autoComplete={autoComplete}
          className="pp-input"
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          className="pp-eye"
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
        >
          <Icon name={visible ? 'eye-off' : 'eye'} size={19} />
        </button>
      </div>
      {hint && !error && (
        <p id={`${id}-hint`} className="pp-help">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="pp-error">
          {error}
        </p>
      )}
    </div>
  )
}

export function AuthPage() {
  const { user, login, register } = useAuth()
  const { begin } = useBrandTransition()
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const focusSummaryRef = useRef(false)
  const summaryRef = useRef(null)

  usePageTitle(mode === 'login' ? 'Log in · PrayPal' : 'Create account · PrayPal')

  const errorEntries = FIELDS[mode].filter((field) => errors[field])
  const fieldId = (field) => `auth-${field}`

  useEffect(() => {
    if (!focusSummaryRef.current || errorEntries.length === 0) return
    summaryRef.current?.focus()
    focusSummaryRef.current = false
  }, [errors, errorEntries.length])

  if (user) return <Navigate to="/" replace />

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => {
      if (!current[name]) return current
      const next = { ...current }
      delete next[name]
      return next
    })
    setFormError('')
  }

  const handleBlur = (event) => {
    const { name } = event.target
    const next = validate(values, mode)
    setErrors((current) => {
      const copy = { ...current }
      if (next[name]) copy[name] = next[name]
      else delete copy[name]
      return copy
    })
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setErrors({})
    setFormError('')
    setValues((current) => ({ ...current, password: '', confirm: '' }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return

    const nextErrors = validate(values, mode)
    if (Object.keys(nextErrors).length > 0) {
      focusSummaryRef.current = true
      setErrors(nextErrors)
      return
    }

    setSubmitting(true)
    setFormError('')

    const credentials = {
      name: values.name,
      email: values.email,
      password: values.password,
    }

    try {
      const result = mode === 'login' ? await login(credentials) : await register(credentials)
      if (result.error) {
        setFormError(result.error)
        return
      }
      begin(mode === 'login' ? 'Signing you in' : 'Creating your account')
      navigate('/', { replace: true })
    } catch {
      setFormError('Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="pp-auth">
      <section className="pp-auth-brand" aria-label="About PrayPal">
        <img
          className="pp-auth-photo"
          src={authSujud}
          alt="A person in sujud on a wooden platform against an orange sunset."
          width="612"
          height="408"
          fetchPriority="high"
          decoding="async"
        />
        <div
          className="pp-auth-photo-blur"
          aria-hidden="true"
          style={{ backgroundImage: `url(${authSujud})` }}
        />
        <div className="pp-auth-scrim" aria-hidden="true" />
        <div className="pp-auth-wash" aria-hidden="true" />

        <div className="pp-auth-content">
          <Wordmark accentClassName="text-[#ff8bde]" className="pp-auth-wordmark text-white" />

          <div className="pp-auth-copy">
            <p className="pp-auth-statement">
              <span>Every Rakat,</span>
              <span>Every Quiet</span>
              <span>Moment</span>
            </p>
            <p className="pp-auth-support">
              PrayPal walks with you as you learn the five daily prayers, one guided step at a
              time. Practice each movement, keep a record of your progress, and find the qiblah
              wherever you are.
            </p>
          </div>

          <div className="pp-auth-foot">
            <div className="pp-five-mark" aria-hidden="true">
              {Array.from({ length: 5 }, (_, index) => (
                <span key={index} />
              ))}
            </div>
            <p className="pp-five-caption">Subuh, Zuhur, Asar, Maghrib, Isyak</p>
          </div>
        </div>
      </section>

      <section className="pp-auth-form" aria-labelledby="auth-title">
        <div className="pp-auth-form-inner">
          <div className="pp-auth-form-kicker">
            <svg className="pp-auth-form-mark" viewBox="0 0 34 16" aria-hidden="true">
              {FORM_MARKS.map((fill, index) => (
                <rect
                  key={fill}
                  x={index * 6.5}
                  y="1"
                  width="4"
                  height="14"
                  rx="2"
                  fill={fill}
                />
              ))}
            </svg>
            <p className="pp-small-note">Prototype account</p>
          </div>
          <h1 id="auth-title" className="pp-page-title mt-3">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h1>
          <p className="pp-page-lede">
            {mode === 'login'
              ? 'Log in to continue your practice record.'
              : 'Set up a local account to begin practicing.'}
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            {errorEntries.length > 0 && (
              <div
                ref={summaryRef}
                tabIndex={-1}
                role="alert"
                aria-labelledby="auth-error-title"
                className="pp-error-summary"
              >
                <h2 id="auth-error-title" className="font-semibold">
                  Check these fields
                </h2>
                <ul>
                  {errorEntries.map((field) => (
                    <li key={field}>
                      <a
                        href={`#${fieldId(field)}`}
                        onClick={(event) => {
                          event.preventDefault()
                          document.getElementById(fieldId(field))?.focus()
                        }}
                      >
                        {errors[field]}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="pp-label">
                  Name
                </label>
                <input
                  id="auth-name"
                  name="name"
                  type="text"
                  value={values.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  autoComplete="name"
                  className="pp-input"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'auth-name-error' : undefined}
                />
                {errors.name && (
                  <p id="auth-name-error" className="pp-error">
                    {errors.name}
                  </p>
                )}
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="pp-label">
                Email address
              </label>
              <input
                id="auth-email"
                name="email"
                type="email"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                autoComplete="email"
                className="pp-input"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'auth-email-error' : undefined}
              />
              {errors.email && (
                <p id="auth-email-error" className="pp-error">
                  {errors.email}
                </p>
              )}
            </div>

            <PasswordField
              id="auth-password"
              name="password"
              label="Password"
              value={values.password}
              onChange={handleChange}
              onBlur={handleBlur}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              error={errors.password}
              hint={mode === 'register' ? 'At least 8 characters.' : undefined}
            />

            {mode === 'register' && (
              <PasswordField
                id="auth-confirm"
                name="confirm"
                label="Confirm password"
                value={values.confirm}
                onChange={handleChange}
                onBlur={handleBlur}
                autoComplete="new-password"
                error={errors.confirm}
              />
            )}

            {formError && (
              <p className="pp-status pp-status-alert" role="alert">
                {formError}
              </p>
            )}

            <button type="submit" className="pp-btn pp-btn-primary w-full" disabled={submitting}>
              {submitting
                ? mode === 'login'
                  ? 'Logging in...'
                  : 'Creating account...'
                : mode === 'login'
                  ? 'Log in'
                  : 'Create account'}
            </button>
          </form>

          <p className="pp-auth-switch">
            {mode === 'login' ? 'New to PrayPal?' : 'Already have an account?'}{' '}
            <button type="button" onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}>
              {mode === 'login' ? 'Create an account' : 'Log in'}
            </button>
          </p>

          <p className="pp-auth-storage">
            This prototype saves accounts in this browser only. Use a demo password, not one you use
            elsewhere.
          </p>
        </div>
      </section>

      <LiquidCursor />
    </main>
  )
}
