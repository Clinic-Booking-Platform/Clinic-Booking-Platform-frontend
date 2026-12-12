import { describe, expect, it } from 'vitest'
import {
  COMMON_ICD10_LIST,
  MEDICINE_UNITS,
  SAMPLE_MEDICINES,
  calculateBMI,
} from './examination.constants'

describe('examination.constants', () => {
  describe('calculateBMI', () => {
    it('trả về null khi thiếu hoặc giá trị cân nặng/chiều cao không hợp lệ', () => {
      expect(calculateBMI()).toBeNull()
      expect(calculateBMI(null, 170)).toBeNull()
      expect(calculateBMI(60, null)).toBeNull()
      expect(calculateBMI(0, 170)).toBeNull()
      expect(calculateBMI(60, 0)).toBeNull()
      expect(calculateBMI(-55, 170)).toBeNull()
      expect(calculateBMI(60, -170)).toBeNull()
    })

    it('phân loại đúng các ngưỡng BMI chuẩn WHO châu Á', () => {
      const underweight = calculateBMI(45, 170) // 15.6
      expect(underweight?.bmi).toBe(15.6)
      expect(underweight?.label).toBe('Nhẹ cân (Gầy)')

      const normal = calculateBMI(62, 170) // 21.5
      expect(normal?.bmi).toBe(21.5)
      expect(normal?.label).toBe('Bình thường')

      const overweight = calculateBMI(70, 170) // 24.2
      expect(overweight?.bmi).toBe(24.2)
      expect(overweight?.label).toBe('Tiền béo phì (Thừa cân)')

      const obese = calculateBMI(85, 170) // 29.4
      expect(obese?.bmi).toBe(29.4)
      expect(obese?.label).toBe('Béo phì')
    })

    it('xử lý chính xác các giá trị biên 18.5, 22.9, 24.9', () => {
      // 18.5 với chiều cao 100cm -> cân nặng 18.5kg => BMI = 18.5 (Bình thường)
      expect(calculateBMI(18.5, 100)?.label).toBe('Bình thường')
      // 22.9 với chiều cao 100cm => Bình thường; 23.0 => Tiền béo phì
      expect(calculateBMI(22.9, 100)?.label).toBe('Bình thường')
      expect(calculateBMI(23.0, 100)?.label).toBe('Tiền béo phì (Thừa cân)')
      // 24.9 => Tiền béo phì; 25.0 => Béo phì
      expect(calculateBMI(24.9, 100)?.label).toBe('Tiền béo phì (Thừa cân)')
      expect(calculateBMI(25.0, 100)?.label).toBe('Béo phì')
    })
  })

  it('cung cấp danh sách ICD-10 và thuốc mẫu đầy đủ thông tin bắt buộc', () => {
    expect(COMMON_ICD10_LIST.length).toBeGreaterThan(0)
    for (const item of COMMON_ICD10_LIST) {
      expect(item.code).toBeTruthy()
      expect(item.name).toBeTruthy()
      expect(item.category).toBeTruthy()
    }

    expect(SAMPLE_MEDICINES.length).toBeGreaterThan(0)
    for (const med of SAMPLE_MEDICINES) {
      expect(med.name).toBeTruthy()
      expect(med.quantity).toBeGreaterThan(0)
      expect(MEDICINE_UNITS).toContain(med.unit)
    }
  })
})
