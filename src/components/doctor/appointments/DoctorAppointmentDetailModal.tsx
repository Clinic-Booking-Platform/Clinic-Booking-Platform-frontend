import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  X,
  User,
  Phone,
  Calendar,
  Clock,
  FileText,
  AlertTriangle,
  CheckCircle2,
  UserX,
  Ban,
  Loader2,
  Package as PackageIcon,
  Video,
  Building,
  Copy,
  ExternalLink,
  Stethoscope,
  ShieldCheck,
} from 'lucide-react'
import { toast } from 'react-toastify'
import { Button } from '@/components/ui/button'
import { appointmentApi } from '@/services/appointment.api'
import {
  formatAppointmentDate,
  formatShortDate,
  formatDateTime,
  getTimeSlotInfo,
  getStatusBadgeConfig,
  getAppointmentTypeBadge,
  extractErrorMessage,
} from '@/components/appointment/appointment.utils'
import type {
  Appointment,
  UpdateAppointmentStatus,
} from '@/types/appointment.types'

export interface DoctorAppointmentDetailModalProps {
  isOpen: boolean
  appointmentId: number | null
  onClose: () => void
  onStatusUpdate?: (appointment: Appointment, newStatus: UpdateAppointmentStatus) => void
  onCancelRequest?: (appointment: Appointment) => void
}

export const DoctorAppointmentDetailModal: React.FC<DoctorAppointmentDetailModalProps> = ({
  isOpen,
  appointmentId,
  onClose,
  onStatusUpdate,
  onCancelRequest,
}) => {
  const navigate = useNavigate()
  const [appointment, setAppointment] = useState<Appointment | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [prevAppointmentId, setPrevAppointmentId] = useState<number | null>(null)
  if (appointmentId !== prevAppointmentId) {
    setPrevAppointmentId(appointmentId)
    setAppointment(null)
    setError(null)
  }

  const isLoading =
    isOpen && Boolean(appointmentId) && appointment?.id !== appointmentId && !error

  // Fetch appointment detail via DOCTOR API
  useEffect(() => {
    if (!isOpen || !appointmentId) return

    let isMounted = true

    appointmentApi
      .getDoctorAppointmentDetail(appointmentId)
      .then((data) => {
        if (isMounted) {
          setAppointment(data)
          setError(null)
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(extractErrorMessage(err, 'Không thể tải chi tiết lịch hẹn'))
        }
      })

    return () => {
      isMounted = false
    }
  }, [isOpen, appointmentId])

  // ESC key listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleCopyLink = (link: string) => {
    navigator.clipboard.writeText(link)
    toast.success('Đã sao chép đường dẫn phòng khám trực tuyến!')
  }

  const slotInfo = appointment ? getTimeSlotInfo(appointment.time_type) : null
  const statusConfig = appointment ? getStatusBadgeConfig(appointment.status) : null
  const typeConfig = appointment ? getAppointmentTypeBadge(appointment.appointment_type) : null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-background/80 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-2xl bg-card border border-border/80 rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/80 bg-muted/20">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
              <FileText className="size-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">
                Chi tiết Ca khám #{appointmentId}
              </h2>
              <p className="text-xs text-muted-foreground">
                Hồ sơ tiếp nhận và quản lý tiến trình khám của bệnh nhân
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="size-8 p-0 cursor-pointer rounded-lg text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
          </Button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center text-muted-foreground">
              <Loader2 className="size-8 animate-spin text-teal-600 mb-2" />
              <p className="text-sm">Đang tải thông tin chi tiết ca khám...</p>
            </div>
          ) : error ? (
            <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300 flex items-center gap-3">
              <AlertTriangle className="size-5 shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          ) : appointment ? (
            <>
              {/* Trạng thái & Hình thức khám */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border border-border/80 bg-muted/30">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground font-medium">Trạng thái:</span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${statusConfig?.classes}`}
                  >
                    <span className={`size-1.5 rounded-full ${statusConfig?.dotClass}`} />
                    <span>{statusConfig?.label}</span>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground font-medium">Hình thức:</span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${typeConfig?.classes}`}
                  >
                    {appointment.appointment_type === 'ONLINE' ? (
                      <Video className="size-3.5" />
                    ) : (
                      <Building className="size-3.5" />
                    )}
                    <span>{typeConfig?.label}</span>
                  </span>
                </div>
              </div>

              {/* Thông tin phòng khám Online nếu có */}
              {appointment.appointment_type === 'ONLINE' && appointment.meeting_link && (
                <div className="p-4 rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-900 dark:text-blue-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      <Video className="size-4 text-blue-600" />
                      <span>Phòng khám trực tuyến (Video Call)</span>
                    </span>
                    <a
                      href={appointment.meeting_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 underline"
                    >
                      <span>Vào phòng khám</span>
                      <ExternalLink className="size-3" />
                    </a>
                  </div>
                  <div className="flex items-center gap-2 bg-background/80 rounded-lg p-2 border border-blue-500/20 text-xs">
                    <span className="truncate flex-1 font-mono text-[11px] text-foreground">
                      {appointment.meeting_link}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopyLink(appointment.meeting_link!)}
                      className="h-7 px-2 text-xs cursor-pointer text-muted-foreground hover:text-foreground"
                    >
                      <Copy className="size-3.5 mr-1" />
                      <span>Sao chép</span>
                    </Button>
                  </div>
                </div>
              )}

              {/* Thông tin Bệnh nhân */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <User className="size-3.5 text-teal-600" />
                  <span>Thông tin Bệnh nhân</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl border border-border/80 bg-card">
                  <div>
                    <span className="text-xs text-muted-foreground">Họ và tên bệnh nhân:</span>
                    <p className="text-sm font-semibold text-foreground mt-0.5">
                      {appointment.patient_name}
                    </p>
                  </div>

                  <div>
                    <span className="text-xs text-muted-foreground">Số điện thoại liên hệ:</span>
                    <p className="text-sm font-semibold text-foreground mt-0.5 flex items-center gap-1">
                      <Phone className="size-3.5 text-teal-600" />
                      <a href={`tel:${appointment.patient_phone}`} className="hover:underline">
                        {appointment.patient_phone}
                      </a>
                    </p>
                  </div>

                  <div>
                    <span className="text-xs text-muted-foreground">Giới tính / Năm sinh:</span>
                    <p className="text-sm text-foreground mt-0.5">
                      {appointment.patient_gender || 'Không cung cấp'} •{' '}
                      {appointment.patient_dob
                        ? formatShortDate(appointment.patient_dob)
                        : 'Không rõ'}
                    </p>
                  </div>

                  <div>
                    <span className="text-xs text-muted-foreground">Địa chỉ:</span>
                    <p className="text-sm text-foreground mt-0.5">
                      {appointment.patient_address || 'Chưa cập nhật địa chỉ'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Thời gian khám & Ca trực */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-teal-600" />
                  <span>Khung giờ & Ca khám</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl border border-border/80 bg-card">
                  <div>
                    <span className="text-xs text-muted-foreground">Ngày hẹn khám:</span>
                    <p className="text-sm font-semibold text-foreground mt-0.5">
                      {formatAppointmentDate(appointment.date)}
                    </p>
                  </div>

                  <div>
                    <span className="text-xs text-muted-foreground">Khung giờ tiếp nhận:</span>
                    <p className="text-sm font-semibold text-foreground mt-0.5 flex items-center gap-1">
                      <Clock className="size-3.5 text-teal-600" />
                      <span>
                        {appointment.time_type} ({slotInfo?.time || 'N/A'})
                      </span>
                    </p>
                  </div>

                  {appointment.package && (
                    <div className="sm:col-span-2 pt-2 border-t border-border/60">
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <PackageIcon className="size-3.5 text-teal-600" />
                        <span>Gói khám dịch vụ:</span>
                      </span>
                      <p className="text-sm font-semibold text-foreground mt-0.5">
                        {appointment.package.name}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Triệu chứng / Lý do khám */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Lý do khám / Triệu chứng ban đầu:
                </h3>
                <div className="p-3.5 rounded-xl border border-border/80 bg-muted/20 text-xs text-foreground leading-relaxed whitespace-pre-wrap">
                  {appointment.symptoms?.trim() || 'Bệnh nhân không ghi chú triệu chứng cụ thể.'}
                </div>
              </div>

              {/* Thông tin hệ thống */}
              <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>Khởi tạo lúc: {formatDateTime(appointment.created_at)}</span>
                {appointment.updated_at && (
                  <span>Cập nhật: {formatDateTime(appointment.updated_at)}</span>
                )}
              </div>
            </>
          ) : null}
        </div>

        {/* Modal Footer / Thao tác quy trình khám */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-4 border-t border-border/80 bg-muted/20">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="cursor-pointer text-xs"
          >
            <span>Đóng</span>
          </Button>

          {appointment && (
            <div className="flex flex-wrap items-center gap-2">
              {/* Nút hủy lịch */}
              {(appointment.status === 'PENDING' || appointment.status === 'CONFIRMED') &&
                onCancelRequest && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      onClose()
                      onCancelRequest(appointment)
                    }}
                    className="cursor-pointer text-xs text-rose-600 border-rose-500/30 hover:bg-rose-500/10"
                  >
                    <Ban className="size-3.5 mr-1" />
                    <span>Hủy lịch hẹn</span>
                  </Button>
                )}

              {/* Nút Xác nhận tiếp nhận */}
              {appointment.status === 'PENDING' && onStatusUpdate && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => onStatusUpdate(appointment, 'CONFIRMED')}
                  className="cursor-pointer text-xs bg-teal-600 hover:bg-teal-700 text-white font-medium"
                >
                  <CheckCircle2 className="size-3.5 mr-1" />
                  <span>Xác nhận tiếp nhận</span>
                </Button>
              )}

              {/* Nút Bắt đầu khám / Thăm khám nếu CONFIRMED */}
              {appointment.status === 'CONFIRMED' && (
                <>
                  {onStatusUpdate && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onStatusUpdate(appointment, 'NO_SHOW')}
                      className="cursor-pointer text-xs text-amber-600 border-amber-500/30 hover:bg-amber-500/10"
                    >
                      <UserX className="size-3.5 mr-1" />
                      <span>Bệnh nhân vắng mặt</span>
                    </Button>
                  )}

                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      onClose()
                      navigate(`/doctor/examination/${appointment.id}`)
                    }}
                    className="cursor-pointer text-xs bg-teal-600 hover:bg-teal-700 text-white font-bold gap-1 shadow-xs"
                  >
                    <Stethoscope className="size-3.5" />
                    <span>Vào phòng khám & Kê đơn</span>
                  </Button>
                </>
              )}

              {/* Nút Xem bệnh án & đơn thuốc nếu COMPLETED */}
              {appointment.status === 'COMPLETED' && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    onClose()
                    navigate(`/doctor/examination/${appointment.id}`)
                  }}
                  className="cursor-pointer text-xs border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 font-bold gap-1"
                >
                  <ShieldCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Xem Hồ sơ bệnh án & Đơn thuốc</span>
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
