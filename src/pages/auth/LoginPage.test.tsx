import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { toast } from 'react-toastify'
import { login } from '@/services/auth.api'
import { useAuthStore, type User } from '@/stores'
import { LoginPage } from './LoginPage'

vi.mock('@/services/auth.api', () => ({
  login: vi.fn(),
}))

vi.mock('react-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

const mockedLogin = vi.mocked(login)

function renderLoginPage() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin/dashboard" element={<div>Admin Dashboard</div>} />
        <Route path="/doctor/dashboard" element={<div>Doctor Dashboard</div>} />
      </Routes>
    </MemoryRouter>
  )
}

function submitCredentials(email: string, password: string = '123456') {
  fireEvent.change(screen.getByLabelText('Email quản trị'), {
    target: { name: 'email', value: email },
  })
  fireEvent.change(screen.getByLabelText('Mật khẩu'), {
    target: { name: 'password', value: password },
  })
  fireEvent.click(screen.getByRole('button', { name: /Đăng nhập hệ thống/i }))
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    useAuthStore.setState({
      user: null,
      adminUser: null,
      token: null,
      isAuthenticated: false,
    })
  })

  it('chặn tài khoản khách hàng (USER), thông báo lỗi và không lưu phiên đăng nhập', async () => {
    const customerUser: User = {
      id: 100,
      full_name: 'Khách Hàng Test',
      email: 'customer@gmail.com',
      phone_number: '0901112233',
      avatar: '',
      roleId: 3,
      role: 'USER',
    }

    mockedLogin.mockResolvedValue({
      access_token: 'user-jwt-token',
      user: customerUser,
    })

    renderLoginPage()
    submitCredentials('customer@gmail.com')

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Tài khoản khách hàng không có quyền truy cập'
      )
    })

    expect(toast.error).not.toHaveBeenCalled()
    expect(toast.success).not.toHaveBeenCalled()
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(useAuthStore.getState().token).toBeNull()
    expect(localStorage.getItem('token')).toBeNull()
    expect(screen.queryByText('Admin Dashboard')).not.toBeInTheDocument()
    expect(screen.queryByText('Doctor Dashboard')).not.toBeInTheDocument()
  })

  it('cho phép Bác sĩ (DOCTOR) đăng nhập và chuyển sang /doctor/dashboard', async () => {
    const doctorUser: User = {
      id: 2,
      full_name: 'BS. Mai Trần',
      email: 'bs.mai.tran@phongkham.vn',
      phone_number: '0912345678',
      avatar: '',
      roleId: 2,
      role: 'DOCTOR',
    }

    mockedLogin.mockResolvedValue({
      access_token: 'doctor-jwt-token',
      user: doctorUser,
    })

    renderLoginPage()
    submitCredentials('bs.mai.tran@phongkham.vn')

    await waitFor(() => {
      expect(screen.getByText('Doctor Dashboard')).toBeInTheDocument()
    })

    expect(toast.success).toHaveBeenCalledWith('Đăng nhập thành công')
    expect(toast.error).not.toHaveBeenCalled()
    expect(useAuthStore.getState().isAuthenticated).toBe(true)
    expect(useAuthStore.getState().user?.role).toBe('DOCTOR')
  })

  it('cho phép Quản trị viên (ADMIN) đăng nhập và chuyển sang /admin/dashboard', async () => {
    const adminUser: User = {
      id: 1,
      full_name: 'Admin',
      email: 'admin@gmail.com',
      phone_number: '0909998887',
      avatar: '',
      roleId: 1,
      role: 'ADMIN',
    }

    mockedLogin.mockResolvedValue({
      access_token: 'admin-jwt-token',
      user: adminUser,
    })

    renderLoginPage()
    submitCredentials('admin@gmail.com')

    await waitFor(() => {
      expect(screen.getByText('Admin Dashboard')).toBeInTheDocument()
    })

    expect(toast.success).toHaveBeenCalledWith('Đăng nhập thành công')
    expect(useAuthStore.getState().isAuthenticated).toBe(true)
    expect(useAuthStore.getState().user?.role).toBe('ADMIN')
  })

  it('hiển thị lỗi khi thông tin đăng nhập sai', async () => {
    mockedLogin.mockRejectedValue({
      response: { data: { message: 'Email hoặc mật khẩu không chính xác' } },
    })

    renderLoginPage()
    submitCredentials('admin@gmail.com', 'wrongpass')

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Email hoặc mật khẩu không chính xác')
    })
    expect(screen.getByRole('alert')).toHaveTextContent('Email hoặc mật khẩu không chính xác')
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
  })
})
