
import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit'

type AuthState = { token?: string, username?: string }
const saved = localStorage.getItem('auth'); 
const initial: AuthState = saved ? JSON.parse(saved) : {}

const authSlice = createSlice({
  name: 'auth',
  initialState: initial as AuthState,
  reducers: {
    setAuth: (s, a: PayloadAction<AuthState>) => {
      Object.assign(s, a.payload)
      localStorage.setItem('auth', JSON.stringify(s))
    },
    clearAuth: (s) => {
      s.token = undefined; s.username = undefined;
      localStorage.removeItem('auth')
    }
  }
})

export const { setAuth, clearAuth } = authSlice.actions

export const store = configureStore({ reducer: { auth: authSlice.reducer } })
export type RootState = ReturnType<typeof store.getState>
