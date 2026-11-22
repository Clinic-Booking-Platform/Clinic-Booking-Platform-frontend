// ================= FILE: src/components/doctor/examination/DoctorPatientBanner.tsx =================
import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  User,
  Phone,
  Calendar,
  Clock,
  Video,
  Building,
  ShieldCheck,
  AlertTriangle,
  Printer,
  ExternalLink,
  MapPin,
  Save,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from 'cn'
import type { Appointment } from '@/types/appointment.types'
import type { MedicalRecordDetail } from '@/types/medical-record.types'
import {
  formatShortDate,
  formatTimeSlot,
  formatGender,
} from '@/components/medical-record/medical-record.utils'

interface DoctorPatientBannerProps {
  appointment: Appointment
  record?: MedicalRecordDetail | null
  isReadOnly: boolean
  isSavingDraft: boolean
  lastSavedTime: string | null
  onSaveDraft?: () => void
  onOpenSignModal?: () => void
  onPrint?: () => void
}

export const DoctorPatientBanner: React.FC<DoctorPatientBannerProps> = ({
  appointment,
  record,
  isReadOnly,
  isSavingDraft,
  lastSavedTime,
  onSaveDraft,
  onOpenSignModal,
  onPrint,
}) => {
  const navigate = useNavigate()

  const isSigned = record?.status === 'SIGNED' || appointment.status === 'COMPLETED'
  const isDraft = !isSigned && Boolean(record?.id)

  return (
    <div className="bg-card border border-border rounded-2xl shadow-xs overflow-hidden print:hidden">
      {/* Top Banner Bar */}
      <div className="px-5 py-3 border-b border-border/80 bg-muted/40 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Back button & Appointment Breadcrumb */}
        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => navigate('/doctor/appointments')}
            className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer -ml-1"
          >
            <ArrowLeft className="size-4 mr-1" />
            <span>Danh sách lịch hẹn</span>
          </Button>

          <span className="text-border">|</span>

          <span className="font-mono text-xs font-semibold text-foreground">
            Ca khám #{appointment.id}
          </span>

          {/* Record Code */}
          {record?.record_code && (
            <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-teal-500/10 text-teal-700 dark:text-teal-300 border border-teal-500/20 font-bold">
              {record.record_code}
            </span>
          )}

          {/* Status Badge */}
          {isSigned ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
              <ShieldCheck className="size-3.5" />
              <span>HỒ SƠ ĐÃ KÝ SỐ</span>
            </span>
          ) : isDraft ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
              <AlertTriangle className="size-3.5" />
              <span>BẢN NHÁP (DRAFT)</span>
            </span>
          ) : null}
        </div>

        {/* Right: Quick actions (Print, Save Draft, Sign) */}
        <div className="flex items-center gap-2">
          {lastSavedTime && !isSigned && (
            <span className="text-[11px] text-muted-foreground hidden sm:inline">
              Lưu nháp: <span className="font-mono font-medium">{lastSavedTime}</span>
            </span>
          )}

          {onPrint && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onPrint}
              className="h-8 px-3 text-xs gap-1.5 cursor-pointer font-medium"
            >
              <Printer className="size-3.5 text-teal-600" />
              <span>In phiếu khám</span>
            </Button>
          )}

          {!isReadOnly && onSaveDraft && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onSaveDraft}
              disabled={isSavingDraft}
              className="h-8 px-3 text-xs gap-1.5 cursor-pointer font-medium hover:bg-muted"
            >
              <Save className="size-3.5" />
              <span>{isSavingDraft ? 'Đang lưu...' : 'Lưu nháp'}</span>
            </Button>
          )}

          {!isReadOnly && onOpenSignModal && (
            <Button
              type="button"
              size="sm"
              onClick={onOpenSignModal}
              className="h-8 px-3 text-xs gap-1.5 cursor-pointer font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-xs"
            >
              <ShieldCheck className="size-3.5" />
              <span>Ký xác nhận & Hoàn tất</span>
            </Button>
          )}
        </div>
      </div>

      {/* Main Patient & Appointment Info Details */}
      <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
        {/* Col 1: Bệnh nhân */}
        <div className="space-y-2 border-b md:border-b-0 md:border-r border-border/60 pb-4 md:pb-0 md:pr-4">
          <div className="flex items-center gap-2 text-muted-foreground font-semibold uppercase text-[10px] tracking-wider">
            <User className="size-3.5 text-teal-600" />
            <span>Thông tin Bệnh nhân</span>
          </div>

          <div className="space-y-1">
            <p className="text-base font-bold text-foreground">
              {appointment.patient_name}
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
              <span>{formatGender(appointment.patient_gender)}</span>
              {appointment.patient_dob && (
                <>
                  <span>•</span>
                  <span>Ngày sinh: {formatShortDate(appointment.patient_dob)}</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-foreground font-mono mt-1">
              <Phone className="size-3 text-muted-foreground" />
              <span>{appointment.patient_phone || 'Chưa cung cấp SĐT'}</span>
            </div>
            {appointment.patient_address && (
              <div className="flex items-center gap-1.5 text-muted-foreground text-[11px] truncate">
                <MapPin className="size-3 shrink-0" />
                <span className="truncate">{appointment.patient_address}</span>
              </div>
            )}
          </div>
        </div>

        {/* Col 2: Chi tiết Ca khám */}
        <div className="space-y-2 border-b md:border-b-0 md:border-r border-border/60 pb-4 md:pb-0 md:pr-4">
          <div className="flex items-center gap-2 text-muted-foreground font-semibold uppercase text-[10px] tracking-wider">
            <Calendar className="size-3.5 text-teal-600" />
            <span>Thời gian & Hình thức</span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-foreground font-semibold">
              <Calendar className="size-3.5 text-muted-foreground" />
              <span>{formatShortDate(appointment.date)}</span>
            </div>
            <div className="flex items-center gap-2 text-foreground">
              <Clock className="size-3.5 text-muted-foreground" />
              <span className="font-medium">{formatTimeSlot(appointment.time_type)}</span>
            </div>
            <div className="pt-1 flex items-center gap-2">
              <span
                className={cn(
                  'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
                  appointment.appointment_type === 'ONLINE'
                    ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20'
                    : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20'
                )}
              >
                {appointment.appointment_type === 'ONLINE' ? (
                  <Video className="size-3" />
                ) : (
                  <Building className="size-3" />
                )}
                <span>
                  {appointment.appointment_type === 'ONLINE'
                    ? 'Tư vấn Trực tuyến'
                    : 'Khám trực tiếp tại viện'}
                </span>
              </span>

              {/* Jitsi Meet link button if Online */}
              {appointment.appointment_type === 'ONLINE' && appointment.meeting_link && (
                <a
                  href={appointment.meeting_link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-teal-600 hover:bg-teal-700 text-white transition-colors cursor-pointer"
                >
                  <Video className="size-3" />
                  <span>Vào phòng gọi</span>
                  <ExternalLink className="size-2.5" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Col 3: Lý do khám ban đầu & Gói dịch vụ */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-muted-foreground font-semibold uppercase text-[10px] tracking-wider">
            <span>Lý do khám / Triệu chứng ban đầu</span>
          </div>

          <div className="p-2.5 rounded-xl bg-muted/40 border border-border/50 text-[11px] text-foreground max-h-24 overflow-y-auto leading-relaxed">
            {appointment.symptoms?.trim() || 'Bệnh nhân không mô tả triệu chứng cụ thể khi đăng ký.'}
          </div>

          {appointment.package && (
            <p className="text-[11px] text-muted-foreground">
              Gói khám dịch vụ:{' '}
              <span className="font-semibold text-foreground">
                {appointment.package.name}
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
