// ================= FILE: src/components/doctor/examination/examination.constants.ts =================

export interface CommonICD10 {
  code: string
  name: string
  category: string
}

export const COMMON_ICD10_LIST: CommonICD10[] = [
  { code: 'J00', name: 'Viêm mũi họng cấp (Cảm thường)', category: 'Hô hấp' },
  { code: 'J02', name: 'Viêm họng cấp', category: 'Hô hấp' },
  { code: 'J03', name: 'Viêm amiđan cấp', category: 'Hô hấp' },
  { code: 'J06', name: 'Nhiễm khuẩn hô hấp trên cấp tính', category: 'Hô hấp' },
  { code: 'J20', name: 'Viêm phế quản cấp', category: 'Hô hấp' },
  { code: 'J45', name: 'Hen phế quản (Suyễn)', category: 'Hô hấp' },
  { code: 'K21', name: 'Bệnh trào ngược dạ dày - thực quản (GERD)', category: 'Tiêu hóa' },
  { code: 'K29', name: 'Viêm dạ dày và tá tràng', category: 'Tiêu hóa' },
  { code: 'A09', name: 'Tiêu chảy và viêm dạ dày - ruột nghi nhiễm trùng', category: 'Tiêu hóa' },
  { code: 'I10', name: 'Tăng huyết áp vô căn (nguyên phát)', category: 'Tim mạch' },
  { code: 'I20', name: 'Đau thắt ngực', category: 'Tim mạch' },
  { code: 'E11', name: 'Đái tháo đường týp 2', category: 'Nội tiết' },
  { code: 'E78', name: 'Rối loạn chuyển hóa lipoprotein & lipid máu', category: 'Nội tiết' },
  { code: 'M54', name: 'Đau lưng / Đau cột sống thắt lưng', category: 'Cơ xương khớp' },
  { code: 'M17', name: 'Thoái hóa khớp gối', category: 'Cơ xương khớp' },
  { code: 'R50', name: 'Sốt không rõ nguyên nhân', category: 'Triệu chứng chung' },
  { code: 'R51', name: 'Nhức đầu', category: 'Triệu chứng chung' },
  { code: 'L20', name: 'Viêm da cơ địa (Atopic dermatitis)', category: 'Da liễu' },
]

export interface SampleMedicine {
  name: string
  dosage: string
  unit: string
  quantity: number
  instructions: string
}

export const SAMPLE_MEDICINES: SampleMedicine[] = [
  {
    name: 'Paracetamol 500mg',
    dosage: '1 viên / lần',
    unit: 'Viên',
    quantity: 10,
    instructions: 'Uống 1 viên khi sốt trên 38.5°C hoặc đau nhiều, cách nhau tối thiểu 4-6 giờ',
  },
  {
    name: 'Amoxicillin 500mg',
    dosage: '1 viên x 2 lần / ngày',
    unit: 'Viên',
    quantity: 14,
    instructions: 'Uống sau bữa ăn sáng và tối, duy trì liên tục trong 7 ngày',
  },
  {
    name: 'Augmentin 1g (Amoxicillin/Clavulanate)',
    dosage: '1 viên x 2 lần / ngày',
    unit: 'Viên',
    quantity: 14,
    instructions: 'Uống vào đầu bữa ăn để giảm khó chịu dạ dày, dùng đủ 7 ngày',
  },
  {
    name: 'Cefixime 200mg',
    dosage: '1 viên x 2 lần / ngày',
    unit: 'Viên',
    quantity: 10,
    instructions: 'Uống sau bữa ăn, cách nhau 12 giờ',
  },
  {
    name: 'Ibuprofen 400mg',
    dosage: '1 viên x 2 lần / ngày',
    unit: 'Viên',
    quantity: 10,
    instructions: 'Uống sau khi ăn no. Không dùng khi có tiền sử loét dạ dày',
  },
  {
    name: 'Omeprazole 20mg',
    dosage: '1 viên / ngày',
    unit: 'Viên',
    quantity: 14,
    instructions: 'Uống trước bữa ăn sáng 30 phút, nuốt nguyên viên thuốc',
  },
  {
    name: 'Esomeprazole 40mg',
    dosage: '1 viên / ngày',
    unit: 'Viên',
    quantity: 14,
    instructions: 'Uống 1 viên vào buổi sáng trước bữa ăn 30-60 phút',
  },
  {
    name: 'Loratadine 10mg',
    dosage: '1 viên / ngày',
    unit: 'Viên',
    quantity: 7,
    instructions: 'Uống 1 viên vào buổi tối trước khi đi ngủ',
  },
  {
    name: 'Oresol 245mg',
    dosage: '1 gói / lần',
    unit: 'Gói',
    quantity: 5,
    instructions: 'Pha 1 gói đúng với 200ml nước đun sôi để nguội, uống rải rác trong ngày',
  },
  {
    name: 'Vitamin C 500mg',
    dosage: '1 viên / ngày',
    unit: 'Viên',
    quantity: 10,
    instructions: 'Uống sau bữa ăn sáng, uống cùng nhiều nước',
  },
]

export const MEDICINE_UNITS = [
  'Viên',
  'Gói',
  'Hộp',
  'Chai',
  'Lọ',
  'Ống',
  'Tuýp',
  'Vỉ',
  'Miếng dán',
  'Ống tiêm',
]

export interface BMIEvaluation {
  bmi: number
  label: string
  colorClass: string
  bgClass: string
}

/**
 * Tính chỉ số BMI theo chuẩn WHO cho người châu Á
 * BMI = Cân nặng (kg) / (Chiều cao (m))^2
 */
export function calculateBMI(weightKg?: number | null, heightCm?: number | null): BMIEvaluation | null {
  if (!weightKg || !heightCm || weightKg <= 0 || heightCm <= 0) return null

  const heightM = heightCm / 100
  const bmi = Number((weightKg / (heightM * heightM)).toFixed(1))

  if (bmi < 18.5) {
    return {
      bmi,
      label: 'Nhẹ cân (Gầy)',
      colorClass: 'text-amber-600 dark:text-amber-400',
      bgClass: 'bg-amber-500/15 border-amber-500/30 text-amber-700 dark:text-amber-300',
    }
  } else if (bmi <= 22.9) {
    return {
      bmi,
      label: 'Bình thường',
      colorClass: 'text-emerald-600 dark:text-emerald-400',
      bgClass: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300',
    }
  } else if (bmi <= 24.9) {
    return {
      bmi,
      label: 'Tiền béo phì (Thừa cân)',
      colorClass: 'text-orange-600 dark:text-orange-400',
      bgClass: 'bg-orange-500/15 border-orange-500/30 text-orange-700 dark:text-orange-300',
    }
  } else {
    return {
      bmi,
      label: 'Béo phì',
      colorClass: 'text-rose-600 dark:text-rose-400',
      bgClass: 'bg-rose-500/15 border-rose-500/30 text-rose-700 dark:text-rose-300',
    }
  }
}
