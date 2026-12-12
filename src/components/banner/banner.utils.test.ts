import { describe, expect, it } from 'vitest'
import {
  createBannerSchema,
  extractErrorMessage,
  formatDate,
  formatDateTime,
  updateBannerSchema,
} from './banner.utils'

describe('banner.utils', () => {
  it('createBannerSchema validate tiêu đề, ảnh và mặc định is_active = true', () => {
    const valid = createBannerSchema.parse({
      title: 'Khuyến mãi khám tổng quát',
      image_url: 'https://cdn.example.com/banner.jpg',
    })
    expect(valid.is_active).toBe(true)

    const invalid = createBannerSchema.safeParse({
      title: 'AB',
      image_url: '   ',
    })
    expect(invalid.success).toBe(false)
  })

  it('updateBannerSchema kiểm tra sort_order phải là số nguyên >= 1', () => {
    expect(updateBannerSchema.safeParse({ sort_order: 2 }).success).toBe(true)
    expect(updateBannerSchema.safeParse({ sort_order: 0 }).success).toBe(false)
    expect(updateBannerSchema.safeParse({ sort_order: 1.5 }).success).toBe(false)
  })

  it('formatDate, formatDateTime và extractErrorMessage', () => {
    expect(formatDate(null)).toBe('N/A')
    expect(formatDate('2026-10-12T00:00:00Z')).toMatch(/\d{2}\/\d{2}\/2026/)
    expect(formatDateTime(undefined)).toBe('N/A')
    expect(extractErrorMessage(undefined)).toBe('Đã xảy ra lỗi, vui lòng thử lại!')
    expect(
      extractErrorMessage({ response: { data: { message: 'Lỗi upload' } } })
    ).toBe('Lỗi upload')
  })
})
