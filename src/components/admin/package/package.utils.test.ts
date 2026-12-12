import { describe, expect, it } from 'vitest'
import {
  PRICE_RANGE_OPTIONS,
  calculateDiscountPercent,
  formatCurrency,
} from './package.utils'

describe('package.utils', () => {
  const normalizeSpaces = (value: string) => value.replace(/\u00a0/g, ' ')

  describe('formatCurrency', () => {
    it('trả về 0 ₫ khi null, undefined hoặc NaN', () => {
      expect(formatCurrency(undefined)).toBe('0 ₫')
      expect(formatCurrency(null)).toBe('0 ₫')
      expect(formatCurrency(Number.NaN)).toBe('0 ₫')
    })

    it('định dạng đúng tiền tệ VNĐ', () => {
      expect(normalizeSpaces(formatCurrency(2500000))).toBe('2.500.000 ₫')
      expect(normalizeSpaces(formatCurrency(0))).toBe('0 ₫')
    })
  })

  describe('calculateDiscountPercent', () => {
    it('tính chính xác phần trăm giảm giá làm tròn', () => {
      expect(calculateDiscountPercent(2500000, 2000000)).toBe(20)
      expect(calculateDiscountPercent(1000000, 755000)).toBe(25)
    })

    it('trả về 0 khi không giảm giá, giá khuyến mãi >= giá gốc hoặc giá gốc <= 0', () => {
      expect(calculateDiscountPercent(1000000, null)).toBe(0)
      expect(calculateDiscountPercent(1000000, 0)).toBe(0)
      expect(calculateDiscountPercent(1000000, 1000000)).toBe(0)
      expect(calculateDiscountPercent(1000000, 1200000)).toBe(0)
      expect(calculateDiscountPercent(0, 500000)).toBe(0)
    })
  })

  it('PRICE_RANGE_OPTIONS chứa lựa chọn mặc định tất cả mức giá', () => {
    expect(PRICE_RANGE_OPTIONS[0]).toEqual({ value: '', label: 'Tất cả mức giá' })
    expect(PRICE_RANGE_OPTIONS).toHaveLength(5)
  })
})
