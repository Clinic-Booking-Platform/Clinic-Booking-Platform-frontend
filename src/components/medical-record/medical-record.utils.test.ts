import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  extractErrorMessage,
  extractVietnamDateOnly,
  formatDateTime,
  formatGender,
  formatShortDate,
  formatTimeSlot,
  getVietnamDateString,
  getVietnamDaysOffsetString,
} from './medical-record.utils'

describe('medical-record.utils', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-17T09:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('formatTimeSlot hiển thị nhãn ca khám chuẩn hoặc fallback', () => {
    expect(formatTimeSlot('T1')).toBe('T1 (08:00 - 09:00)')
    expect(formatTimeSlot('T5')).toBe('T5 (13:00 - 14:00)')
    expect(formatTimeSlot('CUSTOM')).toBe('CUSTOM')
    expect(formatTimeSlot(null)).toBe('N/A')
  })

  it('xử lý ngày giờ và trích xuất ngày theo múi giờ Việt Nam (GMT+7)', () => {
    expect(getVietnamDateString(new Date('2026-11-17T18:00:00.000Z'))).toBe('2026-11-18')
    expect(getVietnamDaysOffsetString(-1)).toBe('2026-11-16')

    expect(extractVietnamDateOnly('2026-11-17')).toBe('2026-11-17')
    expect(extractVietnamDateOnly('2026-11-17T18:00:00.000Z')).toBe('2026-11-18')
    expect(extractVietnamDateOnly(null)).toBe('')

    expect(formatShortDate('2026-11-17')).toBe('17/11/2026')
    expect(formatShortDate('2026-11-17T18:00:00.000Z')).toBe('18/11/2026')
    expect(formatShortDate(null)).toBe('—')

    expect(formatDateTime('2026-11-17T08:30:00.000Z')).toBe('15:30 17/11/2026')
    expect(formatDateTime(undefined)).toBe('—')
  })

  it('formatGender dịch giới tính chính xác', () => {
    expect(formatGender('male')).toBe('Nam')
    expect(formatGender('M')).toBe('Nam')
    expect(formatGender('nam')).toBe('Nam')
    expect(formatGender('female')).toBe('Nữ')
    expect(formatGender('Nữ')).toBe('Nữ')
    expect(formatGender('other')).toBe('Khác')
    expect(formatGender(null)).toBe('—')
  })

  it('extractErrorMessage trả về thông báo phù hợp', () => {
    expect(
      extractErrorMessage({ response: { data: { message: 'Hồ sơ đã ký số' } } }, 'Lỗi')
    ).toBe('Hồ sơ đã ký số')
    expect(extractErrorMessage(new Error('Timeout'), 'Lỗi')).toBe('Timeout')
    expect(extractErrorMessage(null, 'Lỗi mặc định')).toBe('Lỗi mặc định')
  })
})
