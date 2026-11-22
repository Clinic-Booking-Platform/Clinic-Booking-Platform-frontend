// ================= FILE: src/components/doctor/medical-records/DoctorMedicalRecordDetailModal.tsx =================
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  X,
  FileText,
  User,
  Phone,
  Calendar,
  Clock,
  Activity,
  HeartPulse,
  Thermometer,
  Scale,
  Ruler,
  MessageSquare,
  ShieldCheck,
  Printer,
  Pill,
  Edit,
  Loader2,
  FileCheck2,
  AlertTriangle,
  Stethoscope,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'react-toastify'
import { medicalRecordApi } from '@/services/medical-record.api'
import type { MedicalRecordDetail } from '@/types/medical-record.types'
import {
  formatShortDate,
  formatDateTime,
  formatTimeSlot,
  formatGender,
  extractErrorMessage,
} from '@/components/medical-record/medical-record.utils'

interface DoctorMedicalRecordDetailModalProps {
  isOpen: boolean
  recordId: number | null
  onClose: () => void
  onOpenEdit?: (record: MedicalRecordDetail) => void
  onOpenPrescription?: (recordId: number, recordCode: string, patientName: string, isSigned: boolean) => void
  onRecordUpdated?: () => void
}

export const DoctorMedicalRecordDetailModal: React.FC<DoctorMedicalRecordDetailModalProps> = ({
  isOpen,
  recordId,
  onClose,
  onOpenEdit,
  onOpenPrescription,
  onRecordUpdated,
}) => {
  const navigate = useNavigate()
  const [record, setRecord] = useState<MedicalRecordDetail | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSigning, setIsSigning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showSignConfirm, setShowSignConfirm] = useState(false)

  // Reset during render when recordId changes
  const [prevRecordId, setPrevRecordId] = useState<number | null>(null)
  if (recordId !== prevRecordId) {
    setPrevRecordId(recordId)
    setRecord(null)
    setError(null)
    setShowSignConfirm(false)
  }

  // Fetch record detail when modal opens
  useEffect(() => {
    if (!isOpen || !recordId) return

    let isMounted = true

    medicalRecordApi
      .getDoctorMedicalRecordDetail(recordId)
      .then((res) => {
        if (isMounted) {
          setRecord(res.data)
          setIsLoading(false)
        }
      })
      .catch((err) => {
        if (isMounted) {
          const msg = extractErrorMessage(err, 'Không thể tải chi tiết hồ sơ bệnh án.')
          setError(msg)
          toast.error(msg)
          setIsLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [isOpen, recordId])

  // Handle digital signing of medical record
  const handleSignRecord = async () => {
    if (!recordId) return
    setIsSigning(true)
    try {
      await medicalRecordApi.signDoctorMedicalRecord(recordId)
      toast.success('Ký xác nhận đóng hồ sơ bệnh án thành công!')
      setShowSignConfirm(false)
      // Reload detail
      const res = await medicalRecordApi.getDoctorMedicalRecordDetail(recordId)
      setRecord(res.data)
      if (onRecordUpdated) {
        onRecordUpdated()
      }
    } catch (err) {
      const msg = extractErrorMessage(err, 'Ký hồ sơ bệnh án thất bại!')
      toast.error(msg)
    } finally {
      setIsSigning(false)
    }
  }

  // Print helper
  const handlePrint = () => {
    window.print()
  }

  if (!isOpen) return null

  const isDraft = record?.status === 'DRAFT'
  const isSigned = record?.status === 'SIGNED'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden text-card-foreground">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <FileText className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg text-foreground">
                  Chi tiết Hồ sơ Bệnh án
                </h3>
                {record?.record_code && (
                  <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold font-mono bg-primary/10 text-primary border border-primary/20">
                    {record.record_code}
                  </span>
                )}
                {isSigned && (
                  <span className="flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    <ShieldCheck className="size-3" />
                    ĐÃ KÝ SỐ
                  </span>
                )}
                {isDraft && (
                  <span className="flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                    <AlertTriangle className="size-3" />
                    BẢN NHÁP
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Ngày tạo:{' '}
                {record?.created_at
                  ? formatDateTime(record.created_at)
                  : '---'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint}
              disabled={isLoading || !record}
              className="hidden sm:flex items-center gap-1.5 h-8 text-xs cursor-pointer"
            >
              <Printer className="size-3.5" />
              In bệnh án
            </Button>
            <button
              onClick={onClose}
              className="size-8 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm">
          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-muted-foreground">
              <Loader2 className="size-8 animate-spin text-teal-600" />
              <p className="text-xs">Đang tải chi tiết hồ sơ bệnh án...</p>
            </div>
          ) : error ? (
            <div className="py-16 text-center text-rose-500 space-y-2">
              <AlertTriangle className="size-8 mx-auto" />
              <p className="font-medium text-sm">{error}</p>
            </div>
          ) : record ? (
            <>
              {/* Signed Banner if signed */}
              {isSigned && (
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3">
                  <ShieldCheck className="size-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <div className="text-xs text-emerald-700 dark:text-emerald-300">
                    <span className="font-semibold">Hồ sơ bệnh án điện tử hợp lệ:</span> Bệnh án đã được bác sĩ ký số và đóng hồ sơ vào lúc{' '}
                    <span className="font-semibold">{formatDateTime(record.signed_at)}</span>. Toàn bộ thông tin được bảo mật và lưu trữ vĩnh viễn.
                  </div>
                </div>
              )}

              {/* Patient and Appointment Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Patient Information Card */}
                <div className="p-4 rounded-xl bg-muted/40 border border-border/60 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    <User className="size-3.5 text-teal-600" />
                    Thông tin Bệnh nhân
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between py-0.5 border-b border-border/40">
                      <span className="text-muted-foreground">Họ tên:</span>
                      <span className="font-semibold text-foreground">
                        {record.appointment?.patient_name ||
                          record.appointment?.user?.full_name ||
                          'Không xác định'}
                      </span>
                    </div>
                    <div className="flex justify-between py-0.5 border-b border-border/40">
                      <span className="text-muted-foreground">Giới tính:</span>
                      <span className="text-foreground">
                        {formatGender(record.appointment?.user?.gender)}
                      </span>
                    </div>
                    <div className="flex justify-between py-0.5 border-b border-border/40">
                      <span className="text-muted-foreground">Ngày sinh:</span>
                      <span className="text-foreground">
                        {formatShortDate(record.appointment?.user?.date_of_birth)}
                      </span>
                    </div>
                    <div className="flex justify-between py-0.5">
                      <span className="text-muted-foreground">Điện thoại:</span>
                      <span className="font-mono text-foreground flex items-center gap-1">
                        <Phone className="size-3 text-muted-foreground" />
                        {record.appointment?.patient_phone ||
                          record.appointment?.user?.phone_number ||
                          'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Appointment Information Card */}
                <div className="p-4 rounded-xl bg-muted/40 border border-border/60 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    <Calendar className="size-3.5 text-teal-600" />
                    Thông tin Ca khám
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between py-0.5 border-b border-border/40">
                      <span className="text-muted-foreground">Mã ca khám:</span>
                      <span className="font-mono font-medium text-foreground">
                        #{record.appointment?.id || record.appointment_id}
                      </span>
                    </div>
                    <div className="flex justify-between py-0.5 border-b border-border/40">
                      <span className="text-muted-foreground">Ngày khám:</span>
                      <span className="font-medium text-foreground">
                        {formatShortDate(record.appointment?.date)}
                      </span>
                    </div>
                    <div className="flex justify-between py-0.5 border-b border-border/40">
                      <span className="text-muted-foreground">Khung giờ:</span>
                      <span className="font-medium text-foreground flex items-center gap-1">
                        <Clock className="size-3 text-muted-foreground" />
                        {formatTimeSlot(record.appointment?.time_type)}
                      </span>
                    </div>
                    <div className="flex justify-between py-0.5">
                      <span className="text-muted-foreground">Hình thức:</span>
                      <span className="font-medium text-teal-600 dark:text-teal-400">
                        {record.consultation_type === 'ONLINE' ? 'Tư vấn Video Online' : 'Khám trực tiếp tại viện'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Vital Signs (Chỉ số sinh tồn) */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <Activity className="size-3.5 text-teal-600" />
                  Chỉ số Sinh tồn
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <div className="p-3 rounded-xl bg-muted/30 border border-border text-center">
                    <div className="flex items-center justify-center gap-1 text-[11px] text-muted-foreground mb-1">
                      <HeartPulse className="size-3 text-rose-500" /> Huyết áp
                    </div>
                    <span className="font-bold text-foreground">
                      {record.blood_pressure || '---'}
                    </span>
                    <span className="text-[10px] text-muted-foreground block">mmHg</span>
                  </div>

                  <div className="p-3 rounded-xl bg-muted/30 border border-border text-center">
                    <div className="flex items-center justify-center gap-1 text-[11px] text-muted-foreground mb-1">
                      <Activity className="size-3 text-teal-500" /> Mạch
                    </div>
                    <span className="font-bold text-foreground">
                      {record.pulse !== null && record.pulse !== undefined ? record.pulse : '---'}
                    </span>
                    <span className="text-[10px] text-muted-foreground block">lần/phút</span>
                  </div>

                  <div className="p-3 rounded-xl bg-muted/30 border border-border text-center">
                    <div className="flex items-center justify-center gap-1 text-[11px] text-muted-foreground mb-1">
                      <Thermometer className="size-3 text-amber-500" /> Thân nhiệt
                    </div>
                    <span className="font-bold text-foreground">
                      {record.temperature !== null && record.temperature !== undefined ? `${record.temperature}°` : '---'}
                    </span>
                    <span className="text-[10px] text-muted-foreground block">°C</span>
                  </div>

                  <div className="p-3 rounded-xl bg-muted/30 border border-border text-center">
                    <div className="flex items-center justify-center gap-1 text-[11px] text-muted-foreground mb-1">
                      <Scale className="size-3 text-cyan-500" /> Cân nặng
                    </div>
                    <span className="font-bold text-foreground">
                      {record.weight !== null && record.weight !== undefined ? record.weight : '---'}
                    </span>
                    <span className="text-[10px] text-muted-foreground block">kg</span>
                  </div>

                  <div className="p-3 rounded-xl bg-muted/30 border border-border text-center col-span-2 sm:col-span-1">
                    <div className="flex items-center justify-center gap-1 text-[11px] text-muted-foreground mb-1">
                      <Ruler className="size-3 text-indigo-500" /> Chiều cao
                    </div>
                    <span className="font-bold text-foreground">
                      {record.height !== null && record.height !== undefined ? record.height : '---'}
                    </span>
                    <span className="text-[10px] text-muted-foreground block">cm</span>
                  </div>
                </div>
              </div>

              {/* Diagnosis and Examination Findings */}
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-teal-500/5 border border-teal-500/20 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                    <FileCheck2 className="size-4 text-teal-600" />
                    Chẩn đoán Y khoa
                  </div>
                  <p className="font-semibold text-foreground text-base">
                    {record.diagnosis || 'Chưa ghi nhận chẩn đoán'}
                  </p>
                  {record.icd10_code && (
                    <div className="text-xs text-muted-foreground">
                      Mã bệnh ICD-10:{' '}
                      <span className="font-mono font-medium text-foreground">
                        {record.icd10_code}
                      </span>
                      {record.icd10_name && ` - ${record.icd10_name}`}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-muted/30 border border-border space-y-2">
                    <h4 className="font-semibold text-xs text-foreground uppercase tracking-wider">
                      Triệu chứng ban đầu
                    </h4>
                    <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line">
                      {record.symptoms || record.appointment?.symptoms || 'Không ghi nhận triệu chứng đặc biệt.'}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-muted/30 border border-border space-y-2">
                    <h4 className="font-semibold text-xs text-foreground uppercase tracking-wider">
                      Khám lâm sàng
                    </h4>
                    <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line">
                      {record.clinical_examination || 'Chưa có ghi chép khám lâm sàng.'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-muted/30 border border-border space-y-2">
                    <h4 className="font-semibold text-xs text-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <MessageSquare className="size-3.5 text-teal-600" />
                      Lời dặn của Bác sĩ
                    </h4>
                    <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line">
                      {record.doctor_advice || 'Tuân thủ đơn thuốc và chế độ nghỉ ngơi theo chỉ dẫn.'}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-muted/30 border border-border space-y-2">
                    <h4 className="font-semibold text-xs text-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <Calendar className="size-3.5 text-teal-600" />
                      Hẹn tái khám
                    </h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {record.re_examination_date ? (
                        <span className="font-semibold text-foreground">
                          {formatShortDate(record.re_examination_date)}
                        </span>
                      ) : (
                        'Không có lịch hẹn tái khám (khám khi có dấu hiệu bất thường).'
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Prescription Section */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    <Pill className="size-3.5 text-teal-600" />
                    Đơn thuốc đính kèm ({record.prescriptions?.length || 0} loại thuốc)
                  </div>
                  {onOpenPrescription && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        onOpenPrescription(
                          record.id,
                          record.record_code,
                          record.appointment?.patient_name || 'Bệnh nhân',
                          isSigned
                        )
                      }
                      className="h-7 text-xs gap-1.5 cursor-pointer text-teal-600 border-teal-500/30 hover:bg-teal-500/10"
                    >
                      <Pill className="size-3" />
                      {isDraft ? 'Kê đơn / Sửa đơn thuốc' : 'Xem đơn thuốc chi tiết'}
                    </Button>
                  )}
                </div>

                {record.prescriptions && record.prescriptions.length > 0 ? (
                  <div className="border border-border rounded-xl overflow-hidden shadow-xs">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border">
                        <tr>
                          <th className="py-2.5 px-3 w-12 text-center">STT</th>
                          <th className="py-2.5 px-3">Tên thuốc</th>
                          <th className="py-2.5 px-3">Liều lượng</th>
                          <th className="py-2.5 px-3 w-20 text-center">Số lượng</th>
                          <th className="py-2.5 px-3 w-20 text-center">Đơn vị</th>
                          <th className="py-2.5 px-3">Hướng dẫn cách dùng</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {record.prescriptions.map((item, idx) => (
                          <tr key={item.id || idx} className="hover:bg-muted/30">
                            <td className="py-2.5 px-3 text-center text-muted-foreground font-medium">
                              {idx + 1}
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-foreground">
                              {item.medicine_name}
                            </td>
                            <td className="py-2.5 px-3 text-muted-foreground">
                              {item.dosage}
                            </td>
                            <td className="py-2.5 px-3 text-center font-bold text-teal-600 dark:text-teal-400">
                              {item.quantity}
                            </td>
                            <td className="py-2.5 px-3 text-center text-muted-foreground">
                              {item.unit}
                            </td>
                            <td className="py-2.5 px-3 text-muted-foreground">
                              {item.instructions || 'Theo chỉ dẫn'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl border border-dashed border-border text-center text-muted-foreground text-xs">
                    Chưa có đơn thuốc nào được kê cho hồ sơ này.
                  </div>
                )}
              </div>
            </>
          ) : null}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-border bg-muted/20 flex flex-wrap items-center justify-between gap-3">
          <Button variant="ghost" size="sm" onClick={onClose} className="cursor-pointer">
            Đóng
          </Button>

          <div className="flex items-center gap-2">
            {record?.appointment?.id && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onClose()
                  navigate(`/doctor/examination/${record.appointment.id}`)
                }}
                className="gap-1.5 cursor-pointer text-teal-600 dark:text-teal-400 border-teal-500/30 hover:bg-teal-500/10"
              >
                <Stethoscope className="size-3.5" />
                <span>{isDraft ? 'Vào phòng khám tiếp tục' : 'Mở phòng khám'}</span>
              </Button>
            )}

            {isDraft && onOpenEdit && record && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onClose()
                  onOpenEdit(record)
                }}
                className="gap-1.5 cursor-pointer"
              >
                <Edit className="size-3.5" />
                Sửa hồ sơ
              </Button>
            )}

            {isDraft && record && !showSignConfirm && (
              <Button
                size="sm"
                onClick={() => setShowSignConfirm(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 cursor-pointer shadow-xs"
              >
                <ShieldCheck className="size-3.5" />
                Ký và Đóng bệnh án
              </Button>
            )}

            {showSignConfirm && (
              <div className="flex items-center gap-2 animate-in fade-in">
                <span className="text-xs text-rose-500 font-medium">
                  Xác nhận ký số? Sau khi ký sẽ không thể sửa.
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowSignConfirm(false)}
                  disabled={isSigning}
                  className="h-8 text-xs cursor-pointer"
                >
                  Hủy
                </Button>
                <Button
                  size="sm"
                  onClick={handleSignRecord}
                  disabled={isSigning}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white h-8 text-xs gap-1.5 cursor-pointer"
                >
                  {isSigning ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <ShieldCheck className="size-3.5" />
                  )}
                  Đồng ý ký số
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
