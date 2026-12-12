import { describe, expect, it } from 'vitest'
import {
  getNavBreadcrumb,
  getVisibleNavSections,
  isPathAllowedForRole,
} from './navigation.config'

describe('navigation.config', () => {
  describe('getVisibleNavSections', () => {
    it('hiển thị đầy đủ 4 nhóm menu với prefix /admin cho ADMIN', () => {
      const sections = getVisibleNavSections('ADMIN')
      expect(sections).toHaveLength(4)

      const allPaths = sections.flatMap((s) => s.items.map((i) => i.path))
      expect(allPaths).toContain('/admin/dashboard')
      expect(allPaths).toContain('/admin/doctors')
      expect(allPaths).toContain('/admin/banners')
      expect(allPaths.every((p) => p.startsWith('/admin/'))).toBe(true)
    })

    it('ẩn nhóm Quản trị hệ thống và ánh xạ toàn bộ route sang /doctor cho DOCTOR', () => {
      const sections = getVisibleNavSections('DOCTOR')
      expect(sections).toHaveLength(3)

      const titles = sections.map((s) => s.sectionTitle)
      expect(titles).not.toContain('Quản trị hệ thống')

      const allPaths = sections.flatMap((s) => s.items.map((i) => i.path))
      expect(allPaths).toEqual([
        '/doctor/dashboard',
        '/doctor/schedules',
        '/doctor/appointments',
        '/doctor/medical-records',
        '/doctor/prescriptions',
        '/doctor/articles',
      ])
    })

    it('trả về danh sách rỗng cho vai trò USER', () => {
      expect(getVisibleNavSections('USER')).toEqual([])
    })
  })

  describe('isPathAllowedForRole', () => {
    it('cho phép ADMIN truy cập mọi route /admin/*', () => {
      expect(isPathAllowedForRole('/admin/dashboard', 'ADMIN')).toBe(true)
      expect(isPathAllowedForRole('/admin/doctors', 'ADMIN')).toBe(true)
      expect(isPathAllowedForRole('/admin/anything-custom', 'ADMIN')).toBe(true)
      expect(isPathAllowedForRole('/doctor/dashboard', 'ADMIN')).toBe(false)
    })

    it('chỉ cho phép DOCTOR truy cập các route /doctor/* được phân quyền, chặn mọi /admin/*', () => {
      expect(isPathAllowedForRole('/doctor/dashboard', 'DOCTOR')).toBe(true)
      expect(isPathAllowedForRole('/doctor/appointments/12/examine', 'DOCTOR')).toBe(true)
      expect(isPathAllowedForRole('/doctor/medical-records', 'DOCTOR')).toBe(true)
      expect(isPathAllowedForRole('/doctor/articles', 'DOCTOR')).toBe(true)

      // Bác sĩ không được vào /admin/* kể cả trang khám bệnh
      expect(isPathAllowedForRole('/admin/dashboard', 'DOCTOR')).toBe(false)
      expect(isPathAllowedForRole('/admin/schedules', 'DOCTOR')).toBe(false)
      // Bác sĩ không được vào mục chỉ dành cho Admin kể cả khi đổi tiền tố /doctor
      expect(isPathAllowedForRole('/doctor/doctors', 'DOCTOR')).toBe(false)
      expect(isPathAllowedForRole('/doctor/users', 'DOCTOR')).toBe(false)
      expect(isPathAllowedForRole('/doctor/orders', 'DOCTOR')).toBe(false)
    })

    it('chặn hoàn toàn vai trò USER', () => {
      expect(isPathAllowedForRole('/admin/dashboard', 'USER')).toBe(false)
      expect(isPathAllowedForRole('/doctor/dashboard', 'USER')).toBe(false)
    })
  })

  describe('getNavBreadcrumb', () => {
    it('trả về breadcrumb chính xác cho route /admin và route con /doctor/*', () => {
      expect(getNavBreadcrumb('/admin/doctors')).toEqual({
        groupName: 'Quản trị hệ thống',
        itemTitle: 'Quản lý Bác sĩ',
        path: '/admin/doctors',
        description: 'Hồ sơ bác sĩ, phân chuyên khoa, xét duyệt tài khoản',
      })

      expect(getNavBreadcrumb('/doctor/appointments/9/examine')).toEqual({
        groupName: 'Khám chữa bệnh & Lịch trình',
        itemTitle: 'Lịch hẹn khám',
        path: '/doctor/appointments',
        description: 'Tiếp nhận, xác nhận và xử lý lịch hẹn khám',
      })

      expect(getNavBreadcrumb('/admin/dashboard')?.groupName).toBe('Tổng quan')
    })

    it('trả về null với route không tồn tại trong navigation', () => {
      expect(getNavBreadcrumb('/unknown/route')).toBeNull()
    })
  })
})
