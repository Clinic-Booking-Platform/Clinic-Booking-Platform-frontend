import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuthStore, type User } from './auth.store'

const mockAdminUser: User = {
  id: 1,
  full_name: 'Quản trị viên',
  email: 'admin@gmail.com',
  phone_number: '0901234567',
  avatar: '',
  roleId: 1,
  role: 'ADMIN',
}

describe('auth.store', () => {
  beforeEach(() => {
    localStorage.clear()
    useAuthStore.setState({
      user: null,
      adminUser: null,
      token: null,
      isAuthenticated: false,
    })
  })

  it('setLogin lưu thông tin user/token vào store và localStorage', () => {
    useAuthStore.getState().setLogin(mockAdminUser, 'jwt-token-123')

    const state = useAuthStore.getState()
    expect(state.isAuthenticated).toBe(true)
    expect(state.token).toBe('jwt-token-123')
    expect(state.user).toEqual(mockAdminUser)
    expect(state.adminUser).toEqual(mockAdminUser)

    expect(localStorage.getItem('token')).toBe('jwt-token-123')
    expect(JSON.parse(localStorage.getItem('user') || 'null')).toEqual(mockAdminUser)
  })

  it('updateUserProfile cập nhật từng phần user và đồng bộ adminUser + localStorage', () => {
    useAuthStore.getState().setLogin(mockAdminUser, 'jwt-token-123')
    useAuthStore.getState().updateUserProfile({
      full_name: 'Admin Đã Cập Nhật',
      phone_number: '0988777666',
    })

    const state = useAuthStore.getState()
    expect(state.user?.full_name).toBe('Admin Đã Cập Nhật')
    expect(state.adminUser?.phone_number).toBe('0988777666')
    expect(JSON.parse(localStorage.getItem('user') || '{}').full_name).toBe('Admin Đã Cập Nhật')
  })

  it('updateUserProfile không làm thay đổi state khi chưa đăng nhập', () => {
    useAuthStore.getState().updateUserProfile({ full_name: 'Nobody' })
    expect(useAuthStore.getState().user).toBeNull()
    expect(localStorage.getItem('user')).toBeNull()
  })

  it('setLogout xóa sạch state và localStorage', () => {
    useAuthStore.getState().setLogin(mockAdminUser, 'jwt-token-123')
    useAuthStore.getState().setLogout()

    const state = useAuthStore.getState()
    expect(state.isAuthenticated).toBe(false)
    expect(state.user).toBeNull()
    expect(state.adminUser).toBeNull()
    expect(state.token).toBeNull()
    expect(localStorage.getItem('token')).toBeNull()
    expect(localStorage.getItem('user')).toBeNull()
  })

  it('khôi phục phiên đăng nhập từ localStorage và xử lý an toàn nếu JSON bị hỏng', async () => {
    vi.resetModules()
    localStorage.setItem('token', 'corrupted-token')
    localStorage.setItem('user', '{invalid-json')

    const { useAuthStore: reloadedBrokenStore } = await import('./auth.store')
    expect(reloadedBrokenStore.getState().user).toBeNull()
    expect(reloadedBrokenStore.getState().isAuthenticated).toBe(false)

    vi.resetModules()
    localStorage.setItem('token', 'valid-token')
    localStorage.setItem('user', JSON.stringify(mockAdminUser))

    const { useAuthStore: reloadedValidStore } = await import('./auth.store')
    expect(reloadedValidStore.getState().isAuthenticated).toBe(true)
    expect(reloadedValidStore.getState().user?.email).toBe('admin@gmail.com')
  })
})
