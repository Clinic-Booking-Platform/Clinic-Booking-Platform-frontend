import { describe, expect, it, vi } from 'vitest'
import {
  copyToClipboard,
  extractErrorMessage,
  extractVietnamDateOnly,
  formatCurrency,
  formatDateTime,
  formatGender,
  formatShortDate,
  formatTimeSlot,
} from './order.utils'

describe('order.utils', () => {
  const normalizeSpaces = (value: string) => value.replace(/\u00a0/g, ' ')

  it('formatTimeSlot và formatCurrency chuẩn', () => {
    expect(formatTimeSlot('T2')).toBe('T2 (09:00 - 10:00)')
    expect(formatTimeSlot(null)).toBe('N/A')

    expect(formatCurrency(null)).toBe('0 ₫')
    expect(formatCurrency(Number.NaN)).toBe('0 ₫')
    expect(normalizeSpaces(formatCurrency(1500000))).toBe('1.500.000 ₫')
  })

  it('formatShortDate, formatDateTime và extractVietnamDateOnly theo GMT+7', () => {
    expect(extractVietnamDateOnly('2026-10-12T18:00:00.000Z')).toBe('2026-10-13')
    expect(formatShortDate('2026-10-12')).toBe('12/10/2026')
    expect(formatShortDate('2026-10-12T18:00:00.000Z')).toBe('13/10/2026')
    expect(formatDateTime('2026-10-12T08:15:00.000Z')).toBe('12/10/2026 15:15')
    expect(formatDateTime(null)).toBe('—')
  })

  it('formatGender và extractErrorMessage', () => {
    expect(formatGender('Nam')).toBe('Nam')
    expect(formatGender('nu')).toBe('Nữ')
    expect(formatGender('unknown')).toBe('Khác')
    expect(formatGender(undefined)).toBe('—')

    expect(
      extractErrorMessage({ response: { data: { message: 'Đơn đã thanh toán' } } }, 'Lỗi')
    ).toBe('Đơn đã thanh toán')
    expect(extractErrorMessage('error string', 'Lỗi mặc định')).toBe('Lỗi mặc định')
  })

  it('copyToClipboard sử dụng Clipboard API và xử lý lỗi an toàn', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })

    await expect(copyToClipboard('ORD-123')).resolves.toBe(true)
    expect(writeText).toHaveBeenCalledWith('ORD-123')

    writeText.mockRejectedValueOnce(new Error('Permission denied'))
    await expect(copyToClipboard('ORD-123')).resolves.toBe(false)
  })
})
