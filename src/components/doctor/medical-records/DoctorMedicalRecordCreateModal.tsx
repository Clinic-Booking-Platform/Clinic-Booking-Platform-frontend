// ================= FILE: src/components/doctor/medical-records/DoctorMedicalRecordCreateModal.tsx =================
import React, { useState } from 'react'
import {
  X,
  FilePlus2,
  FileEdit,
  Save,
  Loader2,
  AlertCircle,
  Activity,
  HeartPulse,
  Thermometer,
  Scale,
  Ruler,
  Calendar,
  MessageSquare,
  Stethoscope,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'react-toastify'
import { medicalRecordApi } from '@/services/medical-record.api'
import type {
  CreateMedicalRecordDto,
  UpdateMedicalRecordDto,
  MedicalRecordDetail,
} from '@/types/medical-record.types'
import { extractErrorMessage } from '@/components/medical-record/medical-record.utils'

interface DoctorMedicalRecordCreateModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (recordId?: number) => void
  // If editing:
  editRecord?: MedicalRecordDetail | null
  // If creating from a specific appointment:
  appointmentId?: number | null
  patientName?: string | null
}

export const DoctorMedicalRecordCreateModal: React.FC<DoctorMedicalRecordCreateModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  editRecord,
  appointmentId,
  patientName,
}) => {
  const isEdit = Boolean(editRecord)

  // Form states
  const [formData, setFormData] = useState<{
    appointment_id: number | ''
    diagnosis: string
    symptoms: string
    clinical_examination: string
    blood_pressure: string
    pulse: string
    temperature: string
    weight: string
    height: string
    doctor_advice: string
    re_examination_date: string
  }>({
    appointment_id: appointmentId || '',
    diagnosis: '',
    symptoms: '',
    clinical_examination: '',
    blood_pressure: '',
    pulse: '',
    temperature: '',
    weight: '',
    height: '',
    doctor_advice: '',
    re_examination_date: '',
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)

  // Sync state during render when props change
  const [prevRecord, setPrevRecord] = useState<MedicalRecordDetail | null | undefined>(undefined)
  const [prevAppointmentId, setPrevAppointmentId] = useState<number | null | undefined>(undefined)

  if (editRecord !== prevRecord || appointmentId !== prevAppointmentId) {
    setPrevRecord(editRecord)
    setPrevAppointmentId(appointmentId)

    if (editRecord) {
      setFormData({
        appointment_id: editRecord.appointment_id || editRecord.appointment?.id || '',
        diagnosis: editRecord.diagnosis || '',
        symptoms: editRecord.symptoms || '',
        clinical_examination: editRecord.clinical_examination || '',
        blood_pressure: editRecord.blood_pressure || '',
        pulse: editRecord.pulse !== null && editRecord.pulse !== undefined ? String(editRecord.pulse) : '',
        temperature:
          editRecord.temperature !== null && editRecord.temperature !== undefined
            ? String(editRecord.temperature)
            : '',
        weight: editRecord.weight !== null && editRecord.weight !== undefined ? String(editRecord.weight) : '',
        height: editRecord.height !== null && editRecord.height !== undefined ? String(editRecord.height) : '',
        doctor_advice: editRecord.doctor_advice || '',
        re_examination_date: editRecord.re_examination_date ? editRecord.re_examination_date.slice(0, 10) : '',
      })
    } else {
      setFormData({
        appointment_id: appointmentId || '',
        diagnosis: '',
        symptoms: '',
        clinical_examination: '',
        blood_pressure: '',
        pulse: '',
        temperature: '',
        weight: '',
        height: '',
        doctor_advice: '',
        re_examination_date: '',
      })
    }
    setValidationError(null)
  }

  if (!isOpen) return null

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (name === 'diagnosis' && value.trim()) {
      setValidationError(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.diagnosis.trim()) {
      setValidationError('Vui lòng nhập chẩn đoán bệnh án.')
      return
    }

    if (!isEdit && !formData.appointment_id) {
      setValidationError('Vui lòng cung cấp mã ca khám liên kết (appointment_id).')
      return
    }

    setIsSubmitting(true)
    setValidationError(null)

    try {
      if (isEdit && editRecord) {
        const payload: UpdateMedicalRecordDto = {
          diagnosis: formData.diagnosis.trim(),
          symptoms: formData.symptoms.trim() || undefined,
          clinical_examination: formData.clinical_examination.trim() || undefined,
          blood_pressure: formData.blood_pressure.trim() || undefined,
          pulse: formData.pulse ? Number(formData.pulse) : undefined,
          temperature: formData.temperature ? Number(formData.temperature) : undefined,
          weight: formData.weight ? Number(formData.weight) : undefined,
          height: formData.height ? Number(formData.height) : undefined,
          doctor_advice: formData.doctor_advice.trim() || undefined,
          re_examination_date: formData.re_examination_date || undefined,
        }

        const res = await medicalRecordApi.updateDoctorMedicalRecord(editRecord.id, payload)
        toast.success('Cập nhật hồ sơ bệnh án thành công!')
        onSuccess(res.data?.id || editRecord.id)
      } else {
        const payload: CreateMedicalRecordDto = {
          appointment_id: Number(formData.appointment_id),
          diagnosis: formData.diagnosis.trim(),
          symptoms: formData.symptoms.trim() || undefined,
          clinical_examination: formData.clinical_examination.trim() || undefined,
          blood_pressure: formData.blood_pressure.trim() || undefined,
          pulse: formData.pulse ? Number(formData.pulse) : undefined,
          temperature: formData.temperature ? Number(formData.temperature) : undefined,
          weight: formData.weight ? Number(formData.weight) : undefined,
          height: formData.height ? Number(formData.height) : undefined,
          doctor_advice: formData.doctor_advice.trim() || undefined,
          re_examination_date: formData.re_examination_date || undefined,
        }

        const res = await medicalRecordApi.createDoctorMedicalRecord(payload)
        toast.success('Lập hồ sơ bệnh án mới thành công!')
        onSuccess(res.data?.id)
      }
      onClose()
    } catch (err) {
      const msg = extractErrorMessage(err, 'Lưu hồ sơ bệnh án thất bại!')
      setValidationError(msg)
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden text-card-foreground">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              {isEdit ? <FileEdit className="size-5" /> : <FilePlus2 className="size-5" />}
            </div>
            <div>
              <h3 className="font-bold text-lg text-foreground">
                {isEdit ? 'Chỉnh sửa Hồ sơ Bệnh án' : 'Lập Hồ sơ Bệnh án Mới'}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isEdit
                  ? `Hồ sơ mã: ${editRecord?.record_code || '---'}`
                  : patientName
                  ? `Bệnh nhân: ${patientName} (Ca khám #${formData.appointment_id})`
                  : 'Ghi nhận triệu chứng, chẩn đoán và chỉ số sinh tồn của bệnh nhân'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="size-8 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5 text-sm">
          {validationError && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Appointment ID (Hidden or editable if not passed) */}
          {!isEdit && !appointmentId && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Mã ca khám liên kết (Appointment ID) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                name="appointment_id"
                value={formData.appointment_id}
                onChange={handleChange}
                placeholder="Nhập ID ca khám (ví dụ: 102)"
                required
                className="w-full h-9 px-3 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500"
              />
            </div>
          )}

          {/* Diagnosis (Primary field) */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Stethoscope className="size-3.5 text-teal-600" />
              Chẩn đoán bệnh y khoa <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="diagnosis"
              value={formData.diagnosis}
              onChange={handleChange}
              placeholder="Ví dụ: Viêm họng cấp / Cao huyết áp độ 1..."
              required
              className="w-full h-10 px-3.5 rounded-lg border border-border bg-background text-foreground text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {/* Vital Signs (Grid of 5 numbers) */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <Activity className="size-3.5 text-teal-600" />
              Chỉ số Sinh tồn
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label className="text-[11px] text-muted-foreground mb-1 flex items-center gap-1">
                  <HeartPulse className="size-3 text-rose-500" /> Huyết áp
                </label>
                <input
                  type="text"
                  name="blood_pressure"
                  value={formData.blood_pressure}
                  onChange={handleChange}
                  placeholder="120/80"
                  className="w-full h-8 px-2.5 rounded-lg border border-border bg-background text-foreground text-xs text-center focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="text-[11px] text-muted-foreground mb-1 flex items-center gap-1">
                  <Activity className="size-3 text-teal-500" /> Mạch (l/p)
                </label>
                <input
                  type="number"
                  name="pulse"
                  value={formData.pulse}
                  onChange={handleChange}
                  placeholder="75"
                  className="w-full h-8 px-2.5 rounded-lg border border-border bg-background text-foreground text-xs text-center focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="text-[11px] text-muted-foreground mb-1 flex items-center gap-1">
                  <Thermometer className="size-3 text-amber-500" /> Thân nhiệt (°C)
                </label>
                <input
                  type="number"
                  step="0.1"
                  name="temperature"
                  value={formData.temperature}
                  onChange={handleChange}
                  placeholder="36.8"
                  className="w-full h-8 px-2.5 rounded-lg border border-border bg-background text-foreground text-xs text-center focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="text-[11px] text-muted-foreground mb-1 flex items-center gap-1">
                  <Scale className="size-3 text-cyan-500" /> Cân nặng (kg)
                </label>
                <input
                  type="number"
                  step="0.5"
                  name="weight"
                  value={formData.weight}
                  onChange={handleChange}
                  placeholder="65"
                  className="w-full h-8 px-2.5 rounded-lg border border-border bg-background text-foreground text-xs text-center focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="text-[11px] text-muted-foreground mb-1 flex items-center gap-1">
                  <Ruler className="size-3 text-indigo-500" /> Chiều cao (cm)
                </label>
                <input
                  type="number"
                  name="height"
                  value={formData.height}
                  onChange={handleChange}
                  placeholder="170"
                  className="w-full h-8 px-2.5 rounded-lg border border-border bg-background text-foreground text-xs text-center focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>
          </div>

          {/* Symptoms & Clinical Examination */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Triệu chứng ghi nhận
              </label>
              <textarea
                name="symptoms"
                value={formData.symptoms}
                onChange={handleChange}
                rows={3}
                placeholder="Ho khan, sốt nhẹ, đau tức ngực..."
                className="w-full p-2.5 rounded-lg border border-border bg-background text-foreground text-xs leading-relaxed focus:outline-hidden focus:ring-2 focus:ring-teal-500 resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Kết quả khám lâm sàng
              </label>
              <textarea
                name="clinical_examination"
                value={formData.clinical_examination}
                onChange={handleChange}
                rows={3}
                placeholder="Họng đỏ, amidan không sưng, phổi thông khí rõ..."
                className="w-full p-2.5 rounded-lg border border-border bg-background text-foreground text-xs leading-relaxed focus:outline-hidden focus:ring-2 focus:ring-teal-500 resize-none"
              />
            </div>
          </div>

          {/* Advice & Re-examination Date */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold text-foreground flex items-center gap-1">
                <MessageSquare className="size-3.5 text-teal-600" />
                Lời dặn của Bác sĩ
              </label>
              <input
                type="text"
                name="doctor_advice"
                value={formData.doctor_advice}
                onChange={handleChange}
                placeholder="Nghỉ ngơi, uống nhiều nước ấm, tránh thức ăn cay nóng..."
                className="w-full h-9 px-3 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground flex items-center gap-1">
                <Calendar className="size-3.5 text-teal-600" />
                Hẹn tái khám (nếu có)
              </label>
              <input
                type="date"
                name="re_examination_date"
                value={formData.re_examination_date}
                onChange={handleChange}
                className="w-full h-9 px-3 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border bg-muted/20 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting} className="cursor-pointer">
            Hủy bỏ
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="bg-teal-600 hover:bg-teal-700 text-white gap-1.5 cursor-pointer shadow-xs"
          >
            {isSubmitting ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Save className="size-3.5" />
            )}
            {isEdit ? 'Lưu thay đổi' : 'Tạo hồ sơ bệnh án'}
          </Button>
        </div>
      </div>
    </div>
  )
}
