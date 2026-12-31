import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthForm, TextField } from '../components/AuthForm'
import { authService } from '../services/auth'
import { useAuthStore } from '../store/authStore'

export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await authService.login(email, password)
      setAuth(res.user, res.accessToken, res.refreshToken ?? null)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error && err.message === 'Invalid email or password'
        ? 'That email and password don\'t match. Check both and try again.'
        : 'Sign in failed. Try again in a moment.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthForm
      title="Sign in"
      intro="Picking a place works without an account. Reviews and visits need one."
      error={error}
      loading={loading}
      submitLabel="Sign in"
      loadingLabel="Signing in…"
      onSubmit={handleSubmit}
      footer={<>No account yet? <Link to="/register" className="btn btn-quiet px-2 text-primary underline">Create account</Link></>}
    >
      <TextField id="email" label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} required />
      <TextField id="password" label="Password" type="password" autoComplete="current-password" value={password} onChange={setPassword} required />
    </AuthForm>
  )
}
