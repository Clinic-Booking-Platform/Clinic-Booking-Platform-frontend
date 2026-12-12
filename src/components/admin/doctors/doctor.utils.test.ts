import { describe, expect, it } from 'vitest'
import {
  createDoctorSchema,
  extractErrorMessage,
  formatCurrency,
  formatPhoneNumber,
  getDoctorInitials,
  updateDoctorSchema,
} from './doctor.utils'

describe('doctor.utils', () => {
  const normalizeSpaces = (value: string) => value.replace(/\u00a0/g, ' ')

  it('formatCurrency, formatPhoneNumber và getDoctorInitials', () => {
    expect(formatCurrency(null)).toBe('0 ₫')
    expect(normalizeSpaces(formatCurrency(350000))).toBe('350.000 ₫')

    expect(formatPhoneNumber(undefined)).toBe('Chưa cập nhật')
    expect(formatPhoneNumber('0912345678')).toBe('0912 345 678')
    expect(formatPhoneNumber('12345')).toBe('12345')

    expect(getDoctorInitials()).toBe('BS')
    expect(getDoctorInitials('BS. Nguyễn Văn A')).toBe('NA')
    expect(getDoctorInitials('BSCKII. Trần Quốc Huy')).toBe('TH')
    expect(getDoctorInitials('Mai')).toBe('MA')
  })

  it('createDoctorSchema kiểm tra email, độ dài mật khẩu và khớp confirmPassword', () => {
    const mismatch = createDoctorSchema.safeParse({
      fullname: 'Nguyễn Xuân Thành',
      email: 'thanh@clinic.vn',
      password: 'password123',
      confirmPassword: 'password456',
      specialty_id: 1,
      price: 250000,
    })
    expect(mismatch.success).toBe(false)
    if (!mismatch.success) {
      expect(mismatch.error.issues[0].path).toEqual(['confirmPassword'])
    }

    const valid = createDoctorSchema.safeParse({
      fullname: 'Nguyễn Xuân Thành',
      email: 'thanh@clinic.vn',
      password: 'password123',
      confirmPassword: 'password123',
      specialty_id: 1,
      price: 250000,
    })
    expect(valid.success).toBe(true)
  })

  it('updateDoctorSchema cho phép số điện thoại trống hoặc đủ 10 số, chặn giá âm', () => {
    expect(
      updateDoctorSchema.safeParse({
        full_name: 'BS. Mai Trần',
        phone_number: '',
        specialty_id: 2,
        price: 300000,
      }).success
    ).toBe(true)

    expect(
      updateDoctorSchema.safeParse({
        full_name: 'BS. Mai Trần',
        phone_number: '0987 654 321',
        specialty_id: 2,
        price: 300000,
      }).success
    ).toBe(true)

    expect(
      updateDoctorSchema.safeParse({
        full_name: 'BS. Mai Trần',
        phone_number: '12345',
        specialty_id: 2,
        price: -100,
      }).success
    ).toBe(false)
  })

  it('extractErrorMessage trả về thông báo lỗi chuẩn', () => {
    expect(
      extractErrorMessage({ response: { data: { error: 'Conflict' } } }, 'Fallback')
    ).toBe('Conflict')
    expect(extractErrorMessage({}, 'Fallback')).toBe('Fallback')
  })
})
