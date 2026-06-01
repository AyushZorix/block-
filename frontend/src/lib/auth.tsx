import { createContext, useContext, useMemo, useState } from "react"
import type { ReactNode } from "react"

type Role = "admin" | "user" | "supplier"

type AuthState = {
  token: string | null
  role: Role | null
  email: string | null
}

type AuthContextValue = AuthState & {
  login: (token: string) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function parseToken(token: string): { role: Role | null; email: string | null } {
  try {
    const payload = token.split(".")[1]
    const decoded = JSON.parse(atob(payload))
    let role: Role = "user"
    if (decoded?.role === "admin") {
      role = "admin"
    } else if (decoded?.role === "supplier") {
      role = "supplier"
    }
    return { role, email: decoded?.sub ?? null }
  } catch {
    return { role: null, email: null }
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(() => {
    const token = localStorage.getItem("cg_token")
    if (!token) return { token: null, role: null, email: null }
    const parsed = parseToken(token)
    return { token, role: parsed.role, email: parsed.email }
  })

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      login: (token: string) => {
        const parsed = parseToken(token)
        localStorage.setItem("cg_token", token)
        setState({ token, role: parsed.role, email: parsed.email })
      },
      logout: () => {
        localStorage.removeItem("cg_token")
        setState({ token: null, role: null, email: null })
      },
    }),
    [state],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
