import React, { useState } from 'react'
import { Ban, X, Loader2, Calendar, Clock, User, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  formatAppointmentDate,
  getTimeSlotInfo,
} from '@/components/appointment/appointment.utils'
import type { Appointment } from '@/types/appointment.types'

export interface DoctorAppointmentCancelModalProps {
  isOpen: boolean
  appointment: Appointment | null
  isLoading?: boolean
  onClose: () => void
  onConfirm: (reason: string) => void
}

export const DoctorAppointmentCancelModal: React.FC<DoctorAppointmentCancelModalProps> = ({
  isOpen,
  appointment,
  isLoading = false,
  onClose,
  onConfirm,
}) => {
  const [reason, setReason] = useState('')

  if (!isOpen || !appointment) return null

  const slotInfo = getTimeSlotInfo(appointment.time_type)

  const handleConfirm = () => {
    onConfirm(reason.trim())
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md bg-card border border-border/80 rounded-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/80 bg-rose-500/10">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-rose-500/20 text-rose-600 dark:text-rose-400">
              <Ban className="size-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-rose-700 dark:text-rose-400">
                Xác nhận Hủy Ca khám #{appointment.id}
              </h2>
              <p className="text-xs text-muted-foreground">
                Hủy tiếp nhận và hoàn trả slot ca khám của bạn
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={isLoading}
            className="size-8 p-0 cursor-pointer rounded-lg text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <div className="p-3.5 rounded-xl border border-border/80 bg-muted/20 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <User className="size-3.5 text-teal-600" />
                <span>Bệnh nhân:</span>
              </span>
              <span className="font-semibold text-foreground">{appointment.patient_name}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Calendar className="size-3.5 text-teal-600" />
                <span>Ngày khám:</span>
              </span>
              <span className="font-semibold text-foreground">
                {formatAppointmentDate(appointment.date)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Clock className="size-3.5 text-teal-600" />
                <span>Khung giờ:</span>
              </span>
              <span className="font-semibold text-foreground">
                {appointment.time_type} ({slotInfo?.time || 'N/A'})
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Lý do hủy lịch (Gửi thông báo tới bệnh nhân):
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="VD: Bác sĩ có lịch mổ cấp cứu đột xuất, xin chuyển ca khám sang ngày khác..."
              className="w-full p-2.5 rounded-xl border border-input bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600"
            />
          </div>

          <div className="flex items-start gap-2 p-3 rounded-xl border border-amber-500/20 bg-amber-500/10 text-xs text-amber-800 dark:text-amber-200">
            <AlertTriangle className="size-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Khi bác sĩ hủy lịch hẹn, slot khám trong ca sẽ tự động được hoàn lại và trạng thái ca
              hẹn chuyển thành CANCELLED.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-border/80 bg-muted/20">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isLoading}
            className="cursor-pointer text-xs"
          >
            <span>Quay lại</span>
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={handleConfirm}
            disabled={isLoading}
            className="bg-rose-600 hover:bg-rose-700 text-white font-medium cursor-pointer text-xs gap-1.5"
          >
            {isLoading ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                <span>Đang hủy...</span>
              </>
            ) : (
              <>
                <Ban className="size-3.5" />
                <span>Xác nhận Hủy ca khám</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
