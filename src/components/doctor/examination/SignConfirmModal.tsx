// ================= FILE: src/components/doctor/examination/SignConfirmModal.tsx =================
import React from 'react'
import {
  AlertTriangle,
  ShieldCheck,
  X,
  Loader2,
  FileText,
  User,
  Pill,
  Calendar,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

interface SignConfirmModalProps {
  isOpen: boolean
  isSigning: boolean
  patientName: string
  appointmentId: number
  diagnosis: string
  prescriptionCount: number
  reExaminationDate?: string | null
  onClose: () => void
  onConfirmSign: () => void
}

export const SignConfirmModal: React.FC<SignConfirmModalProps> = ({
  isOpen,
  isSigning,
  patientName,
  appointmentId,
  diagnosis,
  prescriptionCount,
  reExaminationDate,
  onClose,
  onConfirmSign,
}) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden text-card-foreground animate-in zoom-in-95 duration-200">
        {/* Header with Alert Icon */}
        <div className="p-6 border-b border-border bg-amber-500/10 dark:bg-amber-500/15 flex items-start gap-4">
          <div className="size-12 rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="size-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-base text-foreground">
              Xác nhận Ký số & Đóng ca khám
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Khóa sửa hồ sơ bệnh án và hoàn tất tiến trình thăm khám
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isSigning}
            className="size-8 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4 text-xs">
          {/* Strict Warning Alert */}
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-300 space-y-1">
            <p className="font-bold text-xs flex items-center gap-1.5">
              <span>Cảnh báo quy chế y tế:</span>
            </p>
            <p className="leading-relaxed text-[11px]">
              Sau khi bác sĩ bấm <strong>Ký xác nhận</strong>, hồ sơ bệnh án và đơn thuốc sẽ chuyển sang trạng thái <strong>ĐÃ KÝ SỐ (SIGNED)</strong> và bị <strong>KHÓA SỬA HOÀN TOÀN</strong>. Lịch hẹn của người bệnh sẽ tự động cập nhật sang <strong>HOÀN THÀNH (COMPLETED)</strong> và không thể thay đổi thông tin lâm sàng.
            </p>
          </div>

          {/* Consultation Summary Card */}
          <div className="p-3.5 rounded-xl bg-muted/40 border border-border/60 space-y-2">
            <p className="font-semibold text-foreground text-[11px] uppercase tracking-wider text-muted-foreground">
              Tóm tắt thông tin ca khám:
            </p>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground flex items-center gap-1">
                  <User className="size-3 text-teal-600" />
                  Bệnh nhân:
                </span>
                <span className="font-bold text-foreground">
                  {patientName} <span className="text-muted-foreground font-normal font-mono">(Ca #{appointmentId})</span>
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground flex items-center gap-1">
                  <FileText className="size-3 text-teal-600" />
                  Chẩn đoán xác định:
                </span>
                <span className="font-bold text-teal-700 dark:text-teal-300 text-right max-w-[240px] truncate">
                  {diagnosis}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground flex items-center gap-1">
                  <Pill className="size-3 text-teal-600" />
                  Đơn thuốc đã kê:
                </span>
                <span className="font-medium text-foreground">
                  {prescriptionCount > 0
                    ? `${prescriptionCount} loại thuốc`
                    : 'Không kê đơn thuốc'}
                </span>
              </div>
              {reExaminationDate && (
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Calendar className="size-3 text-teal-600" />
                    Hẹn ngày tái khám:
                  </span>
                  <span className="font-semibold text-foreground">{reExaminationDate}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-border bg-muted/20 flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={isSigning}
            className="cursor-pointer text-xs"
          >
            Xem lại hồ sơ
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={onConfirmSign}
            disabled={isSigning}
            className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 cursor-pointer font-bold text-xs shadow-xs"
          >
            {isSigning ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                <span>Đang ký số...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="size-3.5" />
                <span>Đồng ý Ký & Hoàn tất khám</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
