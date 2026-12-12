import { describe, expect, it } from 'vitest'
import {
  createArticleSchema,
  extractErrorMessage,
  formatDate,
  formatDateTime,
  formatViews,
  getAuthorInitials,
  slugify,
  updateArticleSchema,
} from './article.utils'

describe('article.utils', () => {
  it('formatViews rút gọn lượt xem chuẩn K / M', () => {
    expect(formatViews(null)).toBe('0')
    expect(formatViews(-5)).toBe('0')
    expect(formatViews(154)).toBe('154')
    expect(formatViews(1250)).toBe('1.3K')
    expect(formatViews(2400000)).toBe('2.4M')
  })

  it('slugify chuẩn hóa tiếng Việt có dấu, chữ đ và ký tự đặc biệt', () => {
    expect(slugify('')).toBe('')
    expect(slugify('Cách phòng ngừa bệnh cao huyết áp')).toBe(
      'cach-phong-ngua-benh-cao-huyet-ap'
    )
    expect(slugify('Đặt lịch khám   Đa Khoa & Xét Nghiệm!')).toBe(
      'dat-lich-kham-da-khoa-xet-nghiem'
    )
  })

  it('getAuthorInitials bỏ học hàm/chức danh và lấy đúng chữ cái viết tắt', () => {
    expect(getAuthorInitials()).toBe('BS')
    expect(getAuthorInitials('BS. Nguyễn Văn A')).toBe('NA')
    expect(getAuthorInitials('PGS. Trần Thị Mai')).toBe('TM')
    expect(getAuthorInitials('Linh')).toBe('LI')
  })

  it('formatDate, formatDateTime và extractErrorMessage', () => {
    expect(formatDate(null)).toBe('N/A')
    expect(formatDate('invalid')).toBe('invalid')
    expect(formatDate('2026-09-20T08:30:00.000Z')).toMatch(/\d{2}\/\d{2}\/2026/)

    expect(formatDateTime(undefined)).toBe('N/A')
    expect(formatDateTime('2026-09-20T08:30:00.000Z')).toContain('2026')

    expect(
      extractErrorMessage({ response: { data: { message: 'Slug đã tồn tại' } } })
    ).toBe('Slug đã tồn tại')
    expect(extractErrorMessage(null)).toBe('Đã xảy ra lỗi, vui lòng thử lại!')
  })

  it('createArticleSchema & updateArticleSchema validate tiêu đề, tác giả và nội dung', () => {
    const validCreate = createArticleSchema.safeParse({
      title: 'Hướng dẫn chăm sóc sức khỏe tim mạch',
      author_id: 3,
      html_content: '<p>Nội dung bài viết chi tiết đủ dài để xuất bản</p>',
    })
    expect(validCreate.success).toBe(true)

    const invalidCreate = createArticleSchema.safeParse({
      title: 'Ngắn',
      author_id: 0,
      html_content: 'Ngắn',
    })
    expect(invalidCreate.success).toBe(false)

    expect(
      updateArticleSchema.safeParse({
        title: 'Cập nhật bài viết y khoa mới',
        html_content: '<p>Nội dung cập nhật hợp lệ</p>',
      }).success
    ).toBe(true)
  })
})
