import { login } from '../actions'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <div className="login-wrap">
      <form action={login} className="card login-card">
        <h1>Assessment Portal</h1>
        <p className="muted">Sign in with your staff account.</p>

        {error && <p className="error">{error}</p>}

        <label>
          Email
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label>
          Password
          <input name="password" type="password" required autoComplete="current-password" />
        </label>
        <button type="submit" className="button">
          Sign in
        </button>
      </form>
    </div>
  )
}
