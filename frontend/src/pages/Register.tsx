import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthForm, TextField } from '../components/AuthForm'
import { authService } from '../services/auth'
import { useAuthStore } from '../store/authStore'

export function Register() {
  const [username, setUsername] = useState('')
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
      const res = await authService.register(username, email, password)
      setAuth(res.user, res.accessToken, res.refreshToken ?? null)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error && err.message === 'Email already registered'
        ? 'This email already has an account. Sign in instead.'
        : 'The account wasn\'t created. Try again in a moment.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthForm
      title="Create account"
      intro="For writing reviews and marking the places you've been."
      error={error}
      loading={loading}
      submitLabel="Create account"
      loadingLabel="Creating account…"
      onSubmit={handleSubmit}
      footer={<>Already have one? <Link to="/login" className="btn btn-quiet px-2 text-primary underline">Sign in</Link></>}
    >
      <TextField id="username" label="Username" autoComplete="username" value={username} onChange={setUsername} required />
      <TextField id="email" label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} required />
      <TextField id="password" label="Password" type="password" autoComplete="new-password" value={password} onChange={setPassword} hint="At least 6 characters." minLength={6} required />
    </AuthForm>
  )
}
