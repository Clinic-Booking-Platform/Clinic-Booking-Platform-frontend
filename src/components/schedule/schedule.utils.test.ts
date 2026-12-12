import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  TIME_SLOTS,
  bulkCreateScheduleSchema,
  doctorBulkCreateScheduleSchema,
  doctorSingleCreateScheduleSchema,
  extractErrorMessage,
  formatScheduleDate,
  formatShortDate,
  getDaysOffsetDateString,
  getOccupancyPercentage,
  getProgressBarColor,
  getRelativeDateBadge,
  getStatusBadgeConfig,
  getTimeSlotInfo,
  getTodayDateString,
  getWeekDays,
  getWeekRangeDisplay,
  isDateInPast,
  normalizeDateStringToYMD,
  updateScheduleSchema,
} from './schedule.utils'

describe('schedule.utils', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    // 2026-10-12 12:00:00 UTC = Thứ Hai 12/10/2026 19:00 GMT+7
    vi.setSystemTime(new Date('2026-10-12T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('TIME_SLOTS và getTimeSlotInfo ánh xạ chính xác các ca T1-T8', () => {
    expect(TIME_SLOTS).toHaveLength(8)
    expect(getTimeSlotInfo('T1')?.time).toBe('08:00 - 09:00')
    expect(getTimeSlotInfo('T8')?.period).toBe('afternoon')
    expect(getTimeSlotInfo(null)).toBeNull()
    expect(getTimeSlotInfo('T99')).toBeNull()
  })

  it('tính toán ngày hôm nay, offset, chuẩn hóa YMD và kiểm tra quá khứ theo múi giờ VN', () => {
    expect(getTodayDateString()).toBe('2026-10-12')
    expect(getDaysOffsetDateString(1)).toBe('2026-10-13')
    expect(getDaysOffsetDateString(-2)).toBe('2026-10-10')

    // 2026-10-12T18:00:00Z = 01:00 ngày 13/10/2026 theo GMT+7
    expect(normalizeDateStringToYMD('2026-10-12T18:00:00Z')).toBe('2026-10-12')
    expect(normalizeDateStringToYMD('2026-10-12')).toBe('2026-10-12')
    expect(normalizeDateStringToYMD(null)).toBe('')

    expect(isDateInPast('2026-10-11')).toBe(true)
    expect(isDateInPast('2026-10-12')).toBe(false)
    expect(isDateInPast('2026-10-13')).toBe(false)
    expect(isDateInPast(null)).toBe(false)
  })

  it('định dạng ngày tiếng Việt và badge tương đối', () => {
    expect(formatScheduleDate('2026-10-12')).toBe('Thứ Hai, 12/10/2026')
    expect(formatScheduleDate(null)).toBe('N/A')
    expect(formatScheduleDate('invalid')).toBe('invalid')

    expect(formatShortDate('2026-10-12')).toBe('12/10/2026')
    expect(formatShortDate('2026-10-12T18:00:00.000Z')).toBe('13/10/2026')
    expect(formatShortDate(null)).toBe('N/A')

    expect(getRelativeDateBadge('2026-10-12T12:00:00Z')?.label).toBe('Hôm nay')
    expect(getRelativeDateBadge('2026-10-13T12:00:00Z')?.label).toBe('Ngày mai')
    expect(getRelativeDateBadge('2026-10-10T12:00:00Z')?.label).toBe('Đã qua')
    expect(getRelativeDateBadge('2026-10-15T12:00:00Z')).toBeNull()
    expect(getRelativeDateBadge(null)).toBeNull()
  })

  it('tính toán tỉ lệ tiếp nhận, màu progress và badge trạng thái', () => {
    expect(getOccupancyPercentage(0, 10)).toBe(0)
    expect(getOccupancyPercentage(5, 10)).toBe(50)
    expect(getOccupancyPercentage(15, 10)).toBe(100)
    expect(getOccupancyPercentage(5, 0)).toBe(0)

    expect(getProgressBarColor(30)).toBe('bg-emerald-500')
    expect(getProgressBarColor(70)).toBe('bg-amber-500')
    expect(getProgressBarColor(100)).toBe('bg-rose-500')

    expect(getStatusBadgeConfig('AVAILABLE').label).toBe('Còn chỗ')
    expect(getStatusBadgeConfig('FULL').label).toBe('Đã đầy')
    expect(getStatusBadgeConfig('CANCELLED').label).toBe('Đã hủy ca')
  })

  it('getWeekDays và getWeekRangeDisplay tạo đúng 7 ngày từ Thứ Hai đến Chủ Nhật', () => {
    // Tham chiếu vào Chủ Nhật 18/10/2026 vẫn phải trả về tuần 12/10 -> 18/10
    const days = getWeekDays('2026-10-18')
    expect(days).toHaveLength(7)
    expect(days[0]).toMatchObject({
      dateString: '2026-10-12',
      dayName: 'Thứ Hai',
      shortDayName: 'T2',
      isToday: true,
      isPast: false,
    })
    expect(days[6]).toMatchObject({
      dateString: '2026-10-18',
      dayName: 'Chủ Nhật',
      shortDayName: 'CN',
    })
    expect(getWeekRangeDisplay('2026-10-14')).toBe('12/10/2026 - 18/10/2026')
  })

  describe('Zod schemas tạo và cập nhật lịch làm việc', () => {
    it('validate bulkCreateScheduleSchema và updateScheduleSchema', () => {
      const validBulk = bulkCreateScheduleSchema.safeParse({
        doctor_id: 5,
        date: '2026-10-12',
        time_types: ['T1', 'T2'],
        max_number: 10,
      })
      expect(validBulk.success).toBe(true)

      const invalidBulk = bulkCreateScheduleSchema.safeParse({
        doctor_id: 0,
        date: '12/10/2026',
        time_types: [],
        max_number: 101,
      })
      expect(invalidBulk.success).toBe(false)

      expect(
        updateScheduleSchema.safeParse({ max_number: 15, status: 'AVAILABLE' }).success
      ).toBe(true)
      expect(
        updateScheduleSchema.safeParse({ max_number: 0, status: 'AVAILABLE' }).success
      ).toBe(false)
    })

    it('doctorBulkCreateScheduleSchema & doctorSingleCreateScheduleSchema chặn ngày quá khứ', () => {
      const pastBulk = doctorBulkCreateScheduleSchema.safeParse({
        date: '2026-10-11',
        time_types: ['T1'],
        max_number: 10,
      })
      expect(pastBulk.success).toBe(false)

      const validBulk = doctorBulkCreateScheduleSchema.safeParse({
        date: '2026-10-12',
        time_types: ['T6', 'T7'],
        max_number: 10,
      })
      expect(validBulk.success).toBe(true)

      const pastSingle = doctorSingleCreateScheduleSchema.safeParse({
        date: '2026-10-10',
        time_type: 'T1',
        max_number: 8,
      })
      expect(pastSingle.success).toBe(false)

      const validSingle = doctorSingleCreateScheduleSchema.safeParse({
        date: '2026-10-13',
        time_type: 'T2',
        max_number: 8,
      })
      expect(validSingle.success).toBe(true)
    })
  })

  it('extractErrorMessage dùng fallback mặc định khi lỗi rỗng', () => {
    expect(extractErrorMessage(undefined)).toBe('Đã xảy ra lỗi, vui lòng thử lại!')
    expect(
      extractErrorMessage({ response: { data: { message: 'Ca khám đã tồn tại' } } })
    ).toBe('Ca khám đã tồn tại')
  })
})
