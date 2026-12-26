import { describe, it, expect } from 'vitest'
import reducer, { setCredentials, logout } from '../../src/store/slices/authSlice'

const user = { id: 'u1', email: 'a@b.com', firstName: 'A', role: 'USER' as const }

describe('authSlice', () => {
  it('setCredentials logs the user in and persists the token', () => {
    const state = reducer(undefined, setCredentials({ user, token: 'tok' }))
    expect(state.isAuthenticated).toBe(true)
    expect(state.user).toEqual(user)
    expect(localStorage.getItem('token')).toBe('tok')
  })

  it('logout clears state and storage', () => {
    const loggedIn = reducer(undefined, setCredentials({ user, token: 'tok' }))
    const state = reducer(loggedIn, logout())
    expect(state.isAuthenticated).toBe(false)
    expect(state.user).toBeNull()
    expect(localStorage.getItem('token')).toBeNull()
  })
})
