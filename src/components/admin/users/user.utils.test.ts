import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  calculateAge,
  extractErrorMessage,
  formatDate,
  formatDateTime,
  formatPhoneNumber,
  getUserInitials,
} from './user.utils'

describe('user.utils', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-10-12T10:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('formatDate & formatDateTime', () => {
    it('xử lý null/undefined và chuỗi ngày không hợp lệ', () => {
      expect(formatDate(null)).toBe('Chưa cập nhật')
      expect(formatDate('invalid-date')).toBe('invalid-date')
      expect(formatDateTime(undefined)).toBe('Chưa cập nhật')
      expect(formatDateTime('bad-date')).toBe('bad-date')
    })

    it('định dạng chuỗi ISO hợp lệ theo locale vi-VN', () => {
      expect(formatDate('1998-05-12T00:00:00.000Z')).toMatch(/\d{2}\/\d{2}\/1998/)
      expect(formatDateTime('2026-05-12T07:30:00.000Z')).toContain('2026')
    })
  })

  describe('calculateAge', () => {
    it('tính đúng tuổi dựa trên ngày hiện tại (trước và sau sinh nhật)', () => {
      // Ngày mock: 2026-10-12
      expect(calculateAge('1998-05-12')).toBe(28) // Đã qua sinh nhật trong năm 2026
      expect(calculateAge('1998-10-12')).toBe(28) // Đúng ngày sinh nhật
      expect(calculateAge('1998-12-20')).toBe(27) // Chưa tới sinh nhật trong năm 2026
    })

    it('trả về null với ngày sinh trống, sai định dạng hoặc ở tương lai', () => {
      expect(calculateAge(null)).toBeNull()
      expect(calculateAge('not-a-date')).toBeNull()
      expect(calculateAge('2030-01-01')).toBeNull()
    })
  })

  describe('getUserInitials', () => {
    it('trích xuất đúng chữ cái viết tắt của tên bệnh nhân', () => {
      expect(getUserInitials()).toBe('BN')
      expect(getUserInitials('   ')).toBe('BN')
      expect(getUserInitials('An')).toBe('AN')
      expect(getUserInitials('Nguyễn Thị Mai')).toBe('NM')
    })
  })

  describe('formatPhoneNumber', () => {
    it('định dạng đúng số điện thoại 10 chữ số và giữ nguyên khi không đủ 10 số', () => {
      expect(formatPhoneNumber(null)).toBe('Chưa cập nhật')
      expect(formatPhoneNumber('0912345678')).toBe('0912 345 678')
      expect(formatPhoneNumber('091-234-5678')).toBe('0912 345 678')
      expect(formatPhoneNumber('19008899')).toBe('19008899')
    })
  })

  describe('extractErrorMessage', () => {
    it('ưu tiên mảng message -> string message -> error -> err.message -> fallback', () => {
      expect(
        extractErrorMessage({ response: { data: { message: ['Lỗi 1', 'Lỗi 2'] } } }, 'Fallback')
      ).toBe('Lỗi 1. Lỗi 2')
      expect(
        extractErrorMessage({ response: { data: { message: '  Email đã tồn tại  ' } } }, 'Fallback')
      ).toBe('Email đã tồn tại')
      expect(
        extractErrorMessage({ response: { data: { error: 'Bad Request' } } }, 'Fallback')
      ).toBe('Bad Request')
      expect(extractErrorMessage(new Error('Network down'), 'Fallback')).toBe('Network down')
      expect(extractErrorMessage(null, 'Fallback')).toBe('Fallback')
    })
  })
})
