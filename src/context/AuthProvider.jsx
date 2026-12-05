import { useState } from 'react'
import { AuthContext } from './auth'
import {
  getSessionUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../lib/storage'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getSessionUser())

  const login = async ({ email, password }) => {
    const result = await loginUser({ email, password })
    if (result.user) setUser(result.user)
    return result
  }

  const register = async ({ name, email, password }) => {
    const result = await registerUser({ name, email, password })
    if (result.user) setUser(result.user)
    return result
  }

  const logout = () => {
    logoutUser()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
