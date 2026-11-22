// ================= FILE: src/services/medical-record.api.ts =================

import api from './axios-clients'
import type {
  MedicalRecordListResponse,
  MedicalRecordDetailResponse,
  PrescriptionDetailResponse,
  MedicalRecordQueryParams,
  CreateMedicalRecordDto,
  UpdateMedicalRecordDto,
  SavePrescriptionDto,
} from '@/types/medical-record.types'

/**
 * Helper gọi API linh hoạt: Thử tiền tố /api/v1/admin trước, nếu 404 thì fallback /admin
 */
async function getWithFallback<T>(paths: string[], config?: object): Promise<T> {
  let lastErr: unknown
  for (const p of paths) {
    try {
      const res = await api.get<T>(p, config)
      return res.data
    } catch (err: unknown) {
      lastErr = err
      const status = (err as { response?: { status?: number } })?.response?.status
      if (status !== 404) {
        throw err
      }
    }
  }
  throw lastErr
}

/** Lấy danh sách hồ sơ bệnh án (Admin - Read-only) */
export const getAdminMedicalRecords = async (
  params?: MedicalRecordQueryParams
): Promise<MedicalRecordListResponse> => {
  const queryParams: Record<string, unknown> = {}
  if (params?.page) queryParams.page = params.page
  if (params?.pageSize) queryParams.pageSize = params.pageSize
  if (params?.search?.trim()) queryParams.search = params.search.trim()
  if (params?.from_date) queryParams.from_date = params.from_date
  if (params?.to_date) queryParams.to_date = params.to_date
  if (params?.doctor_id) queryParams.doctor_id = params.doctor_id

  return getWithFallback<MedicalRecordListResponse>(
    ['/api/v1/admin/medical-records', '/admin/medical-records'],
    { params: queryParams }
  )
}

/** Xem chi tiết hồ sơ bệnh án (Admin - Read-only) */
export const getAdminMedicalRecordDetail = async (
  id: number
): Promise<MedicalRecordDetailResponse> => {
  return getWithFallback<MedicalRecordDetailResponse>([
    `/api/v1/admin/medical-records/${id}`,
    `/admin/medical-records/${id}`,
  ])
}

/** Xem đơn thuốc theo hồ sơ bệnh án (Admin - Read-only) */
export const getAdminPrescription = async (
  medicalRecordId: number
): Promise<PrescriptionDetailResponse> => {
  return getWithFallback<PrescriptionDetailResponse>([
    `/api/v1/admin/prescriptions/medical-record/${medicalRecordId}`,
    `/admin/prescriptions/medical-record/${medicalRecordId}`,
  ])
}

// ═══════════════════════════════════════════════════════════════
// ── PHÂN HỆ BÁC SĨ (DOCTOR PORTAL MEDICAL RECORDS & PRESCRIPTIONS) ──
// ═══════════════════════════════════════════════════════════════

/** Lấy danh sách hồ sơ bệnh án của chính bác sĩ */
export const getDoctorMedicalRecords = async (
  params?: MedicalRecordQueryParams
): Promise<MedicalRecordListResponse> => {
  const queryParams: Record<string, unknown> = {}
  if (params?.page) queryParams.page = params.page
  if (params?.pageSize) queryParams.pageSize = params.pageSize
  if (params?.search?.trim()) queryParams.search = params.search.trim()
  if (params?.from_date) queryParams.from_date = params.from_date
  if (params?.to_date) queryParams.to_date = params.to_date

  const res = await api.get<MedicalRecordListResponse>('/doctor/medical-records', {
    params: queryParams,
  })
  return res.data
}

/** Xem chi tiết hồ sơ bệnh án của bác sĩ */
export const getDoctorMedicalRecordDetail = async (
  id: number
): Promise<MedicalRecordDetailResponse> => {
  const res = await api.get<MedicalRecordDetailResponse>(`/doctor/medical-records/${id}`)
  return res.data
}

/** Tạo mới hồ sơ bệnh án (chỉ khi có lịch hẹn hợp lệ) */
export const createDoctorMedicalRecord = async (
  data: CreateMedicalRecordDto
): Promise<MedicalRecordDetailResponse> => {
  const res = await api.post<MedicalRecordDetailResponse>('/doctor/medical-records', data)
  return res.data
}

/** Cập nhật hồ sơ bệnh án (khi còn là DRAFT) */
export const updateDoctorMedicalRecord = async (
  id: number,
  data: UpdateMedicalRecordDto
): Promise<MedicalRecordDetailResponse> => {
  const res = await api.put<MedicalRecordDetailResponse>(`/doctor/medical-records/${id}`, data)
  return res.data
}

/** Ký xác nhận đóng hồ sơ bệnh án (Chuyển sang SIGNED) */
export const signDoctorMedicalRecord = async (
  id: number
): Promise<{ status: string; message: string; data?: unknown }> => {
  const res = await api.put<{ status: string; message: string; data?: unknown }>(
    `/doctor/medical-records/${id}/sign`
  )
  return res.data
}

/** Lấy đơn thuốc theo hồ sơ bệnh án (Doctor) */
export const getDoctorPrescription = async (
  medicalRecordId: number
): Promise<PrescriptionDetailResponse> => {
  const res = await api.get<PrescriptionDetailResponse>(
    `/doctor/prescriptions/medical-record/${medicalRecordId}`
  )
  return res.data
}

/** Kê đơn thuốc mới cho hồ sơ bệnh án */
export const createDoctorPrescription = async (
  medicalRecordId: number,
  data: SavePrescriptionDto
): Promise<PrescriptionDetailResponse> => {
  const res = await api.post<PrescriptionDetailResponse>(
    `/doctor/prescriptions/medical-record/${medicalRecordId}`,
    data
  )
  return res.data
}

/** Cập nhật toàn bộ đơn thuốc cho hồ sơ bệnh án */
export const updateDoctorPrescription = async (
  medicalRecordId: number,
  data: SavePrescriptionDto
): Promise<PrescriptionDetailResponse> => {
  const res = await api.put<PrescriptionDetailResponse>(
    `/doctor/prescriptions/medical-record/${medicalRecordId}`,
    data
  )
  return res.data
}

/** Xóa 1 loại thuốc khỏi đơn thuốc */
export const deleteDoctorPrescriptionItem = async (
  itemId: number
): Promise<{ status: string; message: string }> => {
  const res = await api.delete<{ status: string; message: string }>(
    `/doctor/prescriptions/${itemId}`
  )
  return res.data
}

export const medicalRecordApi = {
  getAdminMedicalRecords,
  getAdminMedicalRecordDetail,
  getAdminPrescription,
  getDoctorMedicalRecords,
  getDoctorMedicalRecordDetail,
  createDoctorMedicalRecord,
  updateDoctorMedicalRecord,
  signDoctorMedicalRecord,
  getDoctorPrescription,
  createDoctorPrescription,
  updateDoctorPrescription,
  deleteDoctorPrescriptionItem,
}

export default medicalRecordApi
