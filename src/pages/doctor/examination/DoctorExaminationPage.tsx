// ================= FILE: src/pages/doctor/examination/DoctorExaminationPage.tsx =================
import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Stethoscope,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck,
  Save,
  Printer,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'react-toastify'
import { useAuth } from '@/hooks/useAuth'

import { appointmentApi } from '@/services/appointment.api'
import { medicalRecordApi } from '@/services/medical-record.api'
import type { Appointment } from '@/types/appointment.types'
import type {
  MedicalRecordDetail,
  PrescriptionItemDto,
  CreateMedicalRecordDto,
  UpdateMedicalRecordDto,
} from '@/types/medical-record.types'
import { extractErrorMessage } from '@/components/medical-record/medical-record.utils'

import { DoctorPatientBanner } from '@/components/doctor/examination/DoctorPatientBanner'
import { VitalSignsCard, type VitalSignsData } from '@/components/doctor/examination/VitalSignsCard'
import { ClinicalExamCard, type ClinicalExamData } from '@/components/doctor/examination/ClinicalExamCard'
import { AttachmentsUploadCard, type AttachmentItem } from '@/components/doctor/examination/AttachmentsUploadCard'
import { PrescriptionTableCard } from '@/components/doctor/examination/PrescriptionTableCard'
import { AdviceAndFollowUpCard, type AdviceAndFollowUpData } from '@/components/doctor/examination/AdviceAndFollowUpCard'
import { SignConfirmModal } from '@/components/doctor/examination/SignConfirmModal'
import { PrintableExaminationSheet } from '@/components/doctor/examination/PrintableExaminationSheet'
import type { SampleMedicine } from '@/components/doctor/examination/examination.constants'

export const DoctorExaminationPage: React.FC = () => {
  const { appointmentId } = useParams<{ appointmentId: string }>()
  const parsedAppointmentId = appointmentId ? parseInt(appointmentId, 10) : NaN
  const navigate = useNavigate()
  const { user } = useAuth()

  // Base state
  const [appointment, setAppointment] = useState<Appointment | null>(null)
  const [record, setRecord] = useState<MedicalRecordDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Examination form data
  const [vitalSigns, setVitalSigns] = useState<VitalSignsData>({
    blood_pressure: '',
    pulse: '',
    temperature: '',
    weight: '',
    height: '',
  })

  const [clinicalExam, setClinicalExam] = useState<ClinicalExamData>({
    symptoms: '',
    clinical_examination: '',
    diagnosis: '',
    icd10_code: '',
    icd10_name: '',
  })

  const [adviceFollowUp, setAdviceFollowUp] = useState<AdviceAndFollowUpData>({
    doctor_advice: '',
    recommendation: '',
    re_examination_date: '',
  })

  const [attachments, setAttachments] = useState<AttachmentItem[]>([])
  const [prescriptions, setPrescriptions] = useState<PrescriptionItemDto[]>([])
  const [hasExistingPrescriptionInDb, setHasExistingPrescriptionInDb] = useState(false)

  // Action states
  const [isStartingExam, setIsStartingExam] = useState(false)
  const [isSavingDraft, setIsSavingDraft] = useState(false)
  const [isSigning, setIsSigning] = useState(false)
  const [isConfirmingAppointment, setIsConfirmingAppointment] = useState(false)
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null)
  const [isSignModalOpen, setIsSignModalOpen] = useState(false)

  // Populate data from loaded MedicalRecord
  const populateFromRecord = useCallback((rec: MedicalRecordDetail) => {
    setRecord(rec)

    setVitalSigns({
      blood_pressure: rec.blood_pressure || '',
      pulse: rec.pulse !== null && rec.pulse !== undefined ? String(rec.pulse) : '',
      temperature: rec.temperature !== null && rec.temperature !== undefined ? String(rec.temperature) : '',
      weight: rec.weight !== null && rec.weight !== undefined ? String(rec.weight) : '',
      height: rec.height !== null && rec.height !== undefined ? String(rec.height) : '',
    })

    setClinicalExam({
      symptoms: rec.symptoms || '',
      clinical_examination: rec.clinical_examination || '',
      diagnosis: rec.diagnosis || '',
      icd10_code: rec.icd10_code || '',
      icd10_name: rec.icd10_name || '',
    })

    setAdviceFollowUp({
      doctor_advice: rec.doctor_advice || '',
      recommendation: rec.recommendation || '',
      re_examination_date: rec.re_examination_date ? rec.re_examination_date.slice(0, 10) : '',
    })

    if (rec.attachments && Array.isArray(rec.attachments)) {
      setAttachments(
        rec.attachments.map((att) => ({
          id: att.id,
          file_url: att.file_url,
          file_name: att.file_name,
          description: att.description,
        }))
      )
    }

    if (rec.prescriptions && Array.isArray(rec.prescriptions) && rec.prescriptions.length > 0) {
      setHasExistingPrescriptionInDb(true)
      setPrescriptions(
        rec.prescriptions.map((p) => ({
          medicine_name: p.medicine_name,
          dosage: p.dosage,
          quantity: p.quantity,
          unit: p.unit,
          instructions: p.instructions || '',
        }))
      )
    }
  }, [])

  // Fetch initial data
  const loadAppointmentData = useCallback(async () => {
    if (isNaN(parsedAppointmentId)) {
      setError('Mã lịch hẹn không hợp lệ')
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      // 1. Fetch Appointment Detail
      const aptData = await appointmentApi.getDoctorAppointmentDetail(parsedAppointmentId)
      setAppointment(aptData)

      // Initialize symptoms if empty
      setClinicalExam((prev) => ({
        ...prev,
        symptoms: prev.symptoms || aptData.symptoms || '',
      }))

      // 2. Check if Appointment has Medical Record
      // Backend getAppointmentDetail returns medical_record if present
      const rawApt = aptData as unknown as {
        medical_record?: {
          id: number
          record_code: string
          status: string
        }
      }

      if (rawApt.medical_record?.id) {
        // Fetch full medical record detail
        const recRes = await medicalRecordApi.getDoctorMedicalRecordDetail(rawApt.medical_record.id)
        if (recRes.data) {
          populateFromRecord(recRes.data)

          // Also fetch prescriptions specifically to make sure we have latest items
          try {
            const presRes = await medicalRecordApi.getDoctorPrescription(rawApt.medical_record.id)
            const presItems = presRes.data?.prescriptions || []
            if (presItems.length > 0) {
              setHasExistingPrescriptionInDb(true)
              setPrescriptions(
                presItems.map((p) => ({
                  medicine_name: p.medicine_name,
                  dosage: p.dosage,
                  quantity: p.quantity,
                  unit: p.unit,
                  instructions: p.instructions || '',
                }))
              )
            }
          } catch {
            // Ignore if no prescription yet
          }
        }
      }
    } catch (err) {
      const msg = extractErrorMessage(err, 'Không thể tải thông tin ca khám.')
      setError(msg)
      toast.error(msg)
    } finally {
      setIsLoading(false)
    }
  }, [parsedAppointmentId, populateFromRecord])

  useEffect(() => {
    let cancelled = false

    const init = async () => {
      await Promise.resolve()
      if (!cancelled) {
        await loadAppointmentData()
      }
    }

    void init()

    return () => {
      cancelled = true
    }
  }, [loadAppointmentData])

  // Is Form in Read-only (locked after SIGNED or COMPLETED)
  const isSigned = record?.status === 'SIGNED' || appointment?.status === 'COMPLETED'
  const isReadOnly = isSigned

  // 1. Start Examination (Create initial DRAFT record)
  const handleStartExamination = async () => {
    if (!appointment) return
    setIsStartingExam(true)

    try {
      const createPayload: CreateMedicalRecordDto = {
        appointment_id: appointment.id,
        diagnosis: 'Đang thăm khám lâm sàng',
        symptoms: clinicalExam.symptoms || appointment.symptoms || undefined,
        consultation_type: appointment.appointment_type,
      }

      await medicalRecordApi.createDoctorMedicalRecord(createPayload)
      toast.success('Đã khởi tạo hồ sơ bệnh án (Bản nháp) thành công!')

      // Reload full detail
      await loadAppointmentData()
    } catch (err) {
      const msg = extractErrorMessage(err, 'Khởi tạo hồ sơ bệnh án thất bại!')
      toast.error(msg)
    } finally {
      setIsStartingExam(false)
    }
  }

  // 2. Save Draft Handler (Lưu nháp)
  const handleSaveDraft = async () => {
    if (!record?.id) {
      toast.error('Chưa có hồ sơ bệnh án để lưu nháp!')
      return
    }

    setIsSavingDraft(true)

    try {
      // Step A: Update Medical Record fields
      const updatePayload: UpdateMedicalRecordDto = {
        symptoms: clinicalExam.symptoms.trim() || undefined,
        clinical_examination: clinicalExam.clinical_examination.trim() || undefined,
        diagnosis: clinicalExam.diagnosis.trim() || 'Đang thăm khám lâm sàng',
        icd10_code: clinicalExam.icd10_code.trim() || undefined,
        icd10_name: clinicalExam.icd10_name.trim() || undefined,
        blood_pressure: vitalSigns.blood_pressure.trim() || undefined,
        pulse: vitalSigns.pulse ? Number(vitalSigns.pulse) : undefined,
        temperature: vitalSigns.temperature ? Number(vitalSigns.temperature) : undefined,
        weight: vitalSigns.weight ? Number(vitalSigns.weight) : undefined,
        height: vitalSigns.height ? Number(vitalSigns.height) : undefined,
        doctor_advice: adviceFollowUp.doctor_advice.trim() || undefined,
        recommendation: adviceFollowUp.recommendation.trim() || undefined,
        re_examination_date: adviceFollowUp.re_examination_date || undefined,
        attachments: attachments.map((att) => ({
          file_url: att.file_url,
          file_name: att.file_name,
          description: att.description || undefined,
        })),
      }

      await medicalRecordApi.updateDoctorMedicalRecord(record.id, updatePayload)

      // Step B: Save prescriptions if any valid medicine exists
      const validMeds = prescriptions.filter((p) => p.medicine_name.trim())
      if (validMeds.length > 0) {
        const presPayload = {
          items: validMeds.map((m) => ({
            medicine_name: m.medicine_name.trim(),
            dosage: m.dosage.trim() || 'Theo chỉ định',
            quantity: Number(m.quantity) || 1,
            unit: m.unit.trim() || 'Viên',
            instructions: m.instructions?.trim() || undefined,
          })),
        }

        if (hasExistingPrescriptionInDb) {
          await medicalRecordApi.updateDoctorPrescription(record.id, presPayload)
        } else {
          try {
            await medicalRecordApi.createDoctorPrescription(record.id, presPayload)
            setHasExistingPrescriptionInDb(true)
          } catch {
            await medicalRecordApi.updateDoctorPrescription(record.id, presPayload)
            setHasExistingPrescriptionInDb(true)
          }
        }
      }

      const now = new Date()
      const timeStr = now.toLocaleTimeString('vi-VN', { hour12: false })
      setLastSavedTime(timeStr)
      toast.success(`Đã lưu nháp hồ sơ bệnh án & đơn thuốc (${timeStr})!`)
    } catch (err) {
      const msg = extractErrorMessage(err, 'Lưu nháp thất bại!')
      toast.error(msg)
    } finally {
      setIsSavingDraft(false)
    }
  }

  // 3. Open Sign Confirmation Modal
  const handleOpenSignModal = () => {
    // Validate diagnosis
    const diag = clinicalExam.diagnosis.trim()
    if (!diag || diag === 'Đang thăm khám lâm sàng' || diag === 'Chưa có kết luận chẩn đoán') {
      toast.error('Vui lòng nhập Chẩn đoán xác định cho người bệnh trước khi ký số!')
      return
    }

    setIsSignModalOpen(true)
  }

  // 4. Confirm Signing (Chốt & Ký xác nhận đóng ca khám)
  const handleConfirmSign = async () => {
    if (!record?.id) return
    setIsSigning(true)

    try {
      // Step A: Save latest changes first
      await handleSaveDraft()

      // Step B: Sign Medical Record
      await medicalRecordApi.signDoctorMedicalRecord(record.id)

      toast.success(`Đã ký số và đóng hồ sơ bệnh án ca #${parsedAppointmentId}!`)
      setIsSignModalOpen(false)

      // Reload full state
      await loadAppointmentData()
    } catch (err) {
      const msg = extractErrorMessage(err, 'Ký số hồ sơ bệnh án thất bại!')
      toast.error(msg)
    } finally {
      setIsSigning(false)
    }
  }

  // Quick action: Confirm Appointment if PENDING
  const handleConfirmPendingAppointment = async () => {
    if (!appointment) return
    setIsConfirmingAppointment(true)
    try {
      await appointmentApi.updateDoctorAppointmentStatus(appointment.id, 'CONFIRMED')
      toast.success(`Đã xác nhận tiếp nhận ca khám #${appointment.id}!`)
      await loadAppointmentData()
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Tiếp nhận ca khám thất bại!'))
    } finally {
      setIsConfirmingAppointment(false)
    }
  }

  // Form Change Handlers
  const handleVitalSignsChange = (field: keyof VitalSignsData, val: string) => {
    setVitalSigns((prev) => ({ ...prev, [field]: val }))
  }

  const handleClinicalExamChange = (field: keyof ClinicalExamData, val: string) => {
    setClinicalExam((prev) => ({ ...prev, [field]: val }))
  }

  const handleAdviceFollowUpChange = (field: keyof AdviceAndFollowUpData, val: string) => {
    setAdviceFollowUp((prev) => ({ ...prev, [field]: val }))
  }

  // Prescription Handlers
  const handleAddPrescriptionItem = () => {
    setPrescriptions((prev) => [
      ...prev,
      {
        medicine_name: '',
        dosage: '',
        quantity: 10,
        unit: 'Viên',
        instructions: '',
      },
    ])
  }

  const handleRemovePrescriptionItem = (index: number) => {
    setPrescriptions((prev) => prev.filter((_, idx) => idx !== index))
  }

  const handleChangePrescriptionItem = (
    index: number,
    field: keyof PrescriptionItemDto,
    val: string | number
  ) => {
    setPrescriptions((prev) => {
      const copy = [...prev]
      copy[index] = { ...copy[index], [field]: val }
      return copy
    })
  }

  const handleAddSampleMedicine = (sample: SampleMedicine) => {
    setPrescriptions((prev) => [
      ...prev,
      {
        medicine_name: sample.name,
        dosage: sample.dosage,
        quantity: sample.quantity,
        unit: sample.unit,
        instructions: sample.instructions,
      },
    ])
    toast.success(`Đã thêm "${sample.name}" vào đơn thuốc!`)
  }

  // Attachments Handlers
  const handleAddAttachments = (items: AttachmentItem[]) => {
    setAttachments((prev) => [...prev, ...items])
  }

  const handleRemoveAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, idx) => idx !== index))
  }

  const handleUpdateAttachmentDescription = (index: number, description: string) => {
    setAttachments((prev) => {
      const copy = [...prev]
      copy[index] = { ...copy[index], description }
      return copy
    })
  }

  // Print Handler
  const handlePrint = () => {
    window.print()
  }

  // Render Loading State
  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="size-8 animate-spin text-teal-600" />
        <p className="text-xs font-medium">Đang tải phòng khám ca #{appointmentId}...</p>
      </div>
    )
  }

  // Render Error State
  if (error || !appointment) {
    return (
      <div className="py-20 text-center space-y-4 max-w-md mx-auto">
        <div className="size-12 rounded-2xl bg-rose-500/10 text-rose-600 mx-auto flex items-center justify-center">
          <AlertCircle className="size-6" />
        </div>
        <h3 className="font-bold text-foreground text-base">Không thể mở phòng khám</h3>
        <p className="text-xs text-muted-foreground">{error || 'Không tìm thấy ca khám này.'}</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => navigate('/doctor/appointments')}
          className="text-xs gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="size-3.5" />
          <span>Về danh sách lịch hẹn</span>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-20">
      {/* ── 1. CASE: APPOINTMENT IS PENDING ── */}
      {appointment.status === 'PENDING' && (
        <div className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <AlertCircle className="size-6 text-amber-600 dark:text-amber-400 shrink-0" />
            <div>
              <h4 className="font-bold text-sm text-amber-900 dark:text-amber-200">
                Ca khám này đang ở trạng thái Chờ duyệt (PENDING)
              </h4>
              <p className="text-amber-700 dark:text-amber-300 mt-0.5">
                Bác sĩ cần xác nhận tiếp nhận ca khám trước khi bắt đầu quy trình thăm khám và kê đơn.
              </p>
            </div>
          </div>

          <Button
            type="button"
            size="sm"
            disabled={isConfirmingAppointment}
            onClick={handleConfirmPendingAppointment}
            className="bg-teal-600 hover:bg-teal-700 text-white font-bold gap-1.5 cursor-pointer shrink-0 shadow-xs"
          >
            {isConfirmingAppointment ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <CheckCircle2 className="size-3.5" />
            )}
            <span>Tiếp nhận ca khám ngay</span>
          </Button>
        </div>
      )}

      {/* ── 2. CASE: APPOINTMENT IS CANCELLED OR NO_SHOW ── */}
      {(appointment.status === 'CANCELLED' || appointment.status === 'NO_SHOW') && (
        <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-center justify-between">
          <div>
            <h4 className="font-bold text-sm">
              Ca khám này đã bị{' '}
              {appointment.status === 'CANCELLED' ? 'HỦY LỊCH' : 'ĐÁNH DẤU VẮNG MẶT'}
            </h4>
            <p className="text-[11px] mt-0.5">Không thể chỉnh sửa hồ sơ hoặc thực hiện thăm khám.</p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => navigate('/doctor/appointments')}
            className="text-xs cursor-pointer"
          >
            Quay lại
          </Button>
        </div>
      )}

      {/* ── 3. TOP PATIENT BANNER ── */}
      <DoctorPatientBanner
        appointment={appointment}
        record={record}
        isReadOnly={isReadOnly}
        isSavingDraft={isSavingDraft}
        lastSavedTime={lastSavedTime}
        onSaveDraft={record ? handleSaveDraft : undefined}
        onOpenSignModal={record ? handleOpenSignModal : undefined}
        onPrint={isSigned ? handlePrint : undefined}
      />

      {/* ── 4. CASE: CONFIRMED BUT NO MEDICAL RECORD CREATED YET ── */}
      {appointment.status === 'CONFIRMED' && !record && (
        <div className="p-8 rounded-2xl border-2 border-dashed border-teal-500/30 bg-teal-500/5 text-center space-y-4">
          <div className="size-14 rounded-2xl bg-teal-500/15 text-teal-600 dark:text-teal-400 mx-auto flex items-center justify-center">
            <Stethoscope className="size-7" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="font-bold text-base text-foreground">
              Bắt đầu ca khám cho bệnh nhân {appointment.patient_name}
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Nhấn nút bên dưới để khởi tạo Hồ sơ Bệnh án điện tử ở trạng thái Nháp (DRAFT). Bạn có thể vừa thăm khám vừa ghi nhận sinh hiệu, triệu chứng, đính kèm kết quả xét nghiệm và kê đơn thuốc.
            </p>
          </div>

          <Button
            type="button"
            size="lg"
            disabled={isStartingExam}
            onClick={handleStartExamination}
            className="bg-teal-600 hover:bg-teal-700 text-white font-bold gap-2 cursor-pointer shadow-md text-sm px-6"
          >
            {isStartingExam ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Đang khởi tạo ca khám...</span>
              </>
            ) : (
              <>
                <Stethoscope className="size-4" />
                <span>Bắt đầu khám bệnh nhân</span>
              </>
            )}
          </Button>
        </div>
      )}

      {/* ── 5. MAIN EXAMINATION FORM (WHEN RECORD EXISTS) ── */}
      {record && (
        <div className="space-y-6">
          {/* Read-only Signed Alert Notice */}
          {isSigned && (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-3">
                <ShieldCheck className="size-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div>
                  <span className="font-bold text-emerald-800 dark:text-emerald-200">
                    Hồ sơ bệnh án điện tử đã ký số & Khóa sửa hoàn toàn:
                  </span>{' '}
                  <span className="text-emerald-700 dark:text-emerald-300">
                    Bác sĩ đã hoàn tất ca khám và ký đóng hồ sơ bệnh án. Toàn bộ thông tin được bảo mật và lưu trữ vĩnh viễn.
                  </span>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="h-8 px-3 text-xs gap-1.5 cursor-pointer font-bold border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 shrink-0"
              >
                <Printer className="size-3.5" />
                <span>In phiếu khám</span>
              </Button>
            </div>
          )}

          {/* Section 1: Vital Signs */}
          <VitalSignsCard
            data={vitalSigns}
            isReadOnly={isReadOnly}
            onChange={handleVitalSignsChange}
          />

          {/* Section 2: Clinical Examination & Diagnosis */}
          <ClinicalExamCard
            data={clinicalExam}
            isReadOnly={isReadOnly}
            onChange={handleClinicalExamChange}
          />

          {/* Section 3: Attachments / Paraclinical Results (X-ray, MRI, Labs) */}
          <AttachmentsUploadCard
            attachments={attachments}
            isReadOnly={isReadOnly}
            onAddAttachments={handleAddAttachments}
            onRemoveAttachment={handleRemoveAttachment}
            onUpdateDescription={handleUpdateAttachmentDescription}
          />

          {/* Section 4: Electronic Prescription */}
          <PrescriptionTableCard
            items={prescriptions}
            isReadOnly={isReadOnly}
            onAddItem={handleAddPrescriptionItem}
            onRemoveItem={handleRemovePrescriptionItem}
            onChangeItem={handleChangePrescriptionItem}
            onAddSampleMedicine={handleAddSampleMedicine}
          />

          {/* Section 5: Advice & Follow-up */}
          <AdviceAndFollowUpCard
            data={adviceFollowUp}
            isReadOnly={isReadOnly}
            onChange={handleAdviceFollowUpChange}
          />

          {/* Bottom Sticky Action Bar (For Draft Mode) */}
          {!isReadOnly && (
            <div className="fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-md border-t border-border px-6 py-3.5 shadow-xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-xs">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/doctor/appointments')}
                  className="cursor-pointer text-muted-foreground hover:text-foreground text-xs"
                >
                  <ArrowLeft className="size-3.5 mr-1" />
                  <span>Về danh sách</span>
                </Button>

                {lastSavedTime && (
                  <span className="text-muted-foreground hidden sm:inline text-[11px]">
                    Bản nháp đã lưu lúc: <span className="font-mono font-semibold">{lastSavedTime}</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isSavingDraft}
                  onClick={handleSaveDraft}
                  className="h-9 px-4 text-xs font-semibold gap-1.5 cursor-pointer hover:bg-muted"
                >
                  {isSavingDraft ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      <span>Đang lưu...</span>
                    </>
                  ) : (
                    <>
                      <Save className="size-3.5" />
                      <span>Lưu nháp</span>
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  size="sm"
                  onClick={handleOpenSignModal}
                  className="h-9 px-4 text-xs font-bold gap-1.5 bg-teal-600 hover:bg-teal-700 text-white shadow-md cursor-pointer"
                >
                  <ShieldCheck className="size-4" />
                  <span>Ký xác nhận & Hoàn tất khám</span>
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── 6. SIGN CONFIRMATION MODAL ── */}
      <SignConfirmModal
        isOpen={isSignModalOpen}
        isSigning={isSigning}
        patientName={appointment.patient_name}
        appointmentId={appointment.id}
        diagnosis={clinicalExam.diagnosis}
        prescriptionCount={prescriptions.filter((p) => p.medicine_name.trim()).length}
        reExaminationDate={adviceFollowUp.re_examination_date}
        onClose={() => setIsSignModalOpen(false)}
        onConfirmSign={handleConfirmSign}
      />

      {/* ── 7. PRINTABLE EXAMINATION SHEET (Rendered only on print) ── */}
      <PrintableExaminationSheet
        appointment={appointment}
        record={record}
        vitalSigns={vitalSigns}
        clinicalExam={clinicalExam}
        adviceFollowUp={adviceFollowUp}
        attachments={attachments}
        prescriptions={prescriptions.filter((p) => p.medicine_name.trim())}
        doctorName={user?.full_name || 'Bác sĩ điều trị'}
      />
    </div>
  )
}

export default DoctorExaminationPage
