import { describe, expect, it } from 'vitest'
import {
  PRICE_RANGES,
  extractErrorMessage,
  formatCurrency,
  formatGender,
  formatShortDate,
} from './cart.utils'

describe('cart.utils', () => {
  const normalizeSpaces = (value: string) => value.replace(/\u00a0/g, ' ')

  it('formatCurrency hỗ trợ cả number lẫn chuỗi thập phân Decimal từ backend', () => {
    expect(formatCurrency(null)).toBe('0 ₫')
    expect(formatCurrency('')).toBe('0 ₫')
    expect(formatCurrency('invalid')).toBe('0 ₫')
    expect(normalizeSpaces(formatCurrency(450000))).toBe('450.000 ₫')
    expect(normalizeSpaces(formatCurrency('450000.00'))).toBe('450.000 ₫')
  })

  it('formatShortDate, formatGender, extractErrorMessage và PRICE_RANGES', () => {
    expect(PRICE_RANGES).toHaveLength(4)
    expect(formatShortDate('2026-10-12')).toBe('12/10/2026')
    expect(formatShortDate('2026-10-12T18:00:00.000Z')).toBe('13/10/2026')
    expect(formatShortDate(null)).toBe('—')

    expect(formatGender('F')).toBe('Nữ')
    expect(formatGender('male')).toBe('Nam')
    expect(formatGender('unknown')).toBe('Khác')
    expect(formatGender(null)).toBe('—')

    expect(
      extractErrorMessage({ response: { data: { message: 'Giỏ hàng trống' } } }, 'Lỗi')
    ).toBe('Giỏ hàng trống')
    expect(extractErrorMessage(null, 'Lỗi mặc định')).toBe('Lỗi mặc định')
  })
})
