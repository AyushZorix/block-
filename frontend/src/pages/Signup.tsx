import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ShieldCheck, ArrowRight } from "lucide-react"
import { api } from "../lib/api"
import { useAuth } from "../lib/auth"

export default function Signup() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [role, setRole] = useState("user")

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const form = new FormData(e.currentTarget)
    try {
      const payload = {
        name: String(form.get("name")),
        email: String(form.get("email")),
        password: String(form.get("password")),
        role,
        admin_code: role === "admin" ? String(form.get("admin_code") || "") : "",
      }
      const res = await api.signup(payload)
      login(res.token)
      navigate("/app")
    } catch (err: any) {
      setError(err?.message ?? "Signup failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-ink text-ivory flex items-center justify-center px-6">
      <div className="w-full max-w-md rounded-3xl border border-ivory/10 bg-ink/70 p-8 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-accent/20 border border-accent/40 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-accent" />
          </div>
          <div>
            <div className="text-lg font-semibold">Create your account</div>
            <div className="text-xs text-ivory/60">Supply Chain access</div>
          </div>
        </div>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-ivory/50">Name</label>
            <input name="name" required className="input mt-2" placeholder="Alex Rivera" />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-ivory/50">Email</label>
            <input type="email" name="email" required className="input mt-2" placeholder="you@company.com" />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-ivory/50">Password</label>
            <input type="password" name="password" required className="input mt-2" placeholder="••••••••" />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-ivory/50">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="select mt-2"
            >
              <option value="user">User (Client)</option>
              <option value="supplier">Supplier Partner</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          {role === "admin" && (
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-ivory/50">Admin code</label>
              <input name="admin_code" required className="input mt-2" placeholder="e.g. admin-secret" />
              <p className="text-[10px] text-muted mt-1 font-mono">Use default local code: <span className="text-accent">admin-secret</span></p>
            </div>
          )}

          {error && <div className="text-sm text-danger">{error}</div>}

          <button className="btn-primary w-full justify-center" disabled={loading}>
            {loading ? "Creating..." : "Create account"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 text-sm text-ivory/60">
          Already have an account?{" "}
          <Link className="text-accent hover:text-ivory" to="/login">
            Log in
          </Link>
        </div>
      </div>
    </div>
  )
}
