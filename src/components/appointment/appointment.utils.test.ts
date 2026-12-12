import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  canCancelAppointment,
  extractErrorMessage,
  formatAppointmentDate,
  getAppointmentTypeBadge,
  getRelativeDateBadge,
  getStatusBadgeConfig,
  getTimeSlotInfo,
  getVietnamDateString,
  getVietnamDaysOffsetString,
} from './appointment.utils'

describe('appointment.utils', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-10-12T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('lấy thông tin khung giờ và múi giờ Việt Nam chính xác', () => {
    expect(getTimeSlotInfo('T3')?.time).toBe('10:00 - 11:00')
    expect(getTimeSlotInfo('INVALID')).toBeNull()
    expect(getTimeSlotInfo(undefined)).toBeNull()

    // 18:00 UTC ngày 12/10 tương ứng 01:00 ngày 13/10 giờ VN
    expect(getVietnamDateString(new Date('2026-10-12T18:00:00.000Z'))).toBe('2026-10-13')
    expect(getVietnamDaysOffsetString(1)).toBe('2026-10-13')
  })

  it('định dạng ngày hẹn và badge tương đối', () => {
    expect(formatAppointmentDate(null)).toBe('N/A')
    expect(formatAppointmentDate('not-a-date')).toBe('not-a-date')
    expect(formatAppointmentDate('2026-10-12T12:00:00.000Z')).toBe('Thứ Hai, 12/10/2026')

    expect(getRelativeDateBadge('2026-10-12T12:00:00Z')?.label).toBe('Hôm nay')
    expect(getRelativeDateBadge('2026-10-13T12:00:00Z')?.label).toBe('Ngày mai')
    expect(getRelativeDateBadge('2026-10-01T12:00:00Z')?.label).toBe('Đã qua')
    expect(getRelativeDateBadge('2026-10-20T12:00:00Z')).toBeNull()
  })

  it('hiển thị đúng badge trạng thái và hình thức khám', () => {
    expect(getStatusBadgeConfig('PENDING').label).toBe('Chờ duyệt')
    expect(getStatusBadgeConfig('CONFIRMED').label).toBe('Đã xác nhận')
    expect(getStatusBadgeConfig('COMPLETED').label).toBe('Đã hoàn thành')
    expect(getStatusBadgeConfig('CANCELLED').label).toBe('Đã hủy')
    expect(getStatusBadgeConfig('NO_SHOW').label).toBe('Vắng mặt')

    expect(getAppointmentTypeBadge('ONLINE').label).toBe('Trực tuyến')
    expect(getAppointmentTypeBadge('OFFLINE').label).toBe('Trực tiếp')
    expect(getAppointmentTypeBadge(null).label).toBe('Trực tiếp')
  })

  it('canCancelAppointment chỉ cho phép hủy khi PENDING hoặc CONFIRMED', () => {
    expect(canCancelAppointment('PENDING')).toBe(true)
    expect(canCancelAppointment('CONFIRMED')).toBe(true)
    expect(canCancelAppointment('COMPLETED')).toBe(false)
    expect(canCancelAppointment('CANCELLED')).toBe(false)
    expect(canCancelAppointment('NO_SHOW')).toBe(false)
  })

  it('extractErrorMessage trích xuất đúng thông báo lỗi', () => {
    expect(
      extractErrorMessage({ response: { data: { message: ['Thiếu lý do', 'Sai trạng thái'] } } })
    ).toBe('Thiếu lý do. Sai trạng thái')
    expect(extractErrorMessage(undefined, 'Lỗi mặc định')).toBe('Lỗi mặc định')
  })
})
