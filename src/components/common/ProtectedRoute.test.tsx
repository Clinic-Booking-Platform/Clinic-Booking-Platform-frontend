import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuth } from '@/hooks/useAuth'
import { ProtectedRoute } from './ProtectedRoute'

vi.mock('@/hooks/useAuth', () => ({
  useAuth: vi.fn(),
}))

const mockedUseAuth = vi.mocked(useAuth)

function renderProtectedRoute(
  initialEntry: string,
  allowedRoles?: Array<'ADMIN' | 'DOCTOR' | 'USER'>
) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/login" element={<div>Trang Đăng Nhập</div>} />
        <Route path="/" element={<div>Trang Chủ Bệnh Nhân</div>} />
        <Route
          path="/protected"
          element={
            <ProtectedRoute allowedRoles={allowedRoles}>
              <div>Nội Dung Được Bảo Vệ</div>
            </ProtectedRoute>
          }
        />
        <Route path="/nested" element={<ProtectedRoute allowedRoles={allowedRoles} />}>
          <Route index element={<div>Nội Dung Outlet</div>} />
        </Route>
      </Routes>
    </MemoryRouter>
  )
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('hiển thị trạng thái loading khi phiên đăng nhập đang được kiểm tra', () => {
    mockedUseAuth.mockReturnValue({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: true,
      role: 'USER',
      isAdmin: false,
      isDoctor: false,
      isUser: true,
      login: vi.fn(),
      logout: vi.fn(),
      updateUserProfile: vi.fn(),
    })

    renderProtectedRoute('/protected')
    expect(screen.getByText('Đang xác thực quyền truy cập...')).toBeInTheDocument()
  })

  it('điều hướng sang /login khi chưa đăng nhập', () => {
    mockedUseAuth.mockReturnValue({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      role: 'USER',
      isAdmin: false,
      isDoctor: false,
      isUser: true,
      login: vi.fn(),
      logout: vi.fn(),
      updateUserProfile: vi.fn(),
    })

    renderProtectedRoute('/protected')
    expect(screen.getByText('Trang Đăng Nhập')).toBeInTheDocument()
  })

  it('ngăn tài khoản USER (bệnh nhân) truy cập Dashboard và chuyển về trang chủ /', () => {
    mockedUseAuth.mockReturnValue({
      user: {
        id: 10,
        full_name: 'Bệnh Nhân',
        email: 'patient@example.com',
        phone_number: '0901112223',
        avatar: '',
        roleId: 3,
        role: 'USER',
      },
      token: 'user-token',
      isAuthenticated: true,
      isLoading: false,
      role: 'USER',
      isAdmin: false,
      isDoctor: false,
      isUser: true,
      login: vi.fn(),
      logout: vi.fn(),
      updateUserProfile: vi.fn(),
    })

    renderProtectedRoute('/protected', ['ADMIN', 'DOCTOR'])
    expect(screen.getByText('Trang Chủ Bệnh Nhân')).toBeInTheDocument()
  })

  it('hiển thị màn hình 403 Forbidden khi DOCTOR truy cập route chỉ dành cho ADMIN', () => {
    mockedUseAuth.mockReturnValue({
      user: {
        id: 2,
        full_name: 'BS. Mai Trần',
        email: 'bs.mai.tran@phongkham.vn',
        phone_number: '0912345678',
        avatar: '',
        roleId: 2,
        role: 'DOCTOR',
      },
      token: 'doctor-token',
      isAuthenticated: true,
      isLoading: false,
      role: 'DOCTOR',
      isAdmin: false,
      isDoctor: true,
      isUser: false,
      login: vi.fn(),
      logout: vi.fn(),
      updateUserProfile: vi.fn(),
    })

    renderProtectedRoute('/protected', ['ADMIN'])
    expect(screen.getByText('Lỗi 403')).toBeInTheDocument()
    expect(screen.getByText('Không có quyền truy cập')).toBeInTheDocument()
    expect(screen.queryByText('Nội Dung Được Bảo Vệ')).not.toBeInTheDocument()
  })

  it('cho phép hiển thị children và Outlet khi đúng phân quyền ADMIN/DOCTOR', () => {
    mockedUseAuth.mockReturnValue({
      user: {
        id: 1,
        full_name: 'Admin',
        email: 'admin@gmail.com',
        phone_number: '0909998887',
        avatar: '',
        roleId: 1,
        role: 'ADMIN',
      },
      token: 'admin-token',
      isAuthenticated: true,
      isLoading: false,
      role: 'ADMIN',
      isAdmin: true,
      isDoctor: false,
      isUser: false,
      login: vi.fn(),
      logout: vi.fn(),
      updateUserProfile: vi.fn(),
    })

    renderProtectedRoute('/protected', ['ADMIN'])
    expect(screen.getByText('Nội Dung Được Bảo Vệ')).toBeInTheDocument()

    renderProtectedRoute('/nested', ['ADMIN', 'DOCTOR'])
    expect(screen.getByText('Nội Dung Outlet')).toBeInTheDocument()
  })
})
