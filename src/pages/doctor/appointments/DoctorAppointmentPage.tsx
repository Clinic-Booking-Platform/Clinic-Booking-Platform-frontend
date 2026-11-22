import React, { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import {
  CalendarClock,
  Clock,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Search,
  Filter,
  RefreshCw,
  Video,
  Building,
  Ban,
  Eye,
  Stethoscope,
  ShieldCheck,
  UserX,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Pagination } from '@/components/ui/pagination'
import { toast } from 'react-toastify'
import { cn } from 'cn'

import { appointmentApi } from '@/services/appointment.api'
import type {
  Appointment,
  PaginationMeta,
  AppointmentStatusFilter,
  UpdateAppointmentStatus,
} from '@/types/appointment.types'
import {
  formatAppointmentDate,
  getTimeSlotInfo,
  getStatusBadgeConfig,
  getAppointmentTypeBadge,
  extractErrorMessage,
} from '@/components/appointment/appointment.utils'

import { DoctorAppointmentDetailModal } from '@/components/doctor/appointments/DoctorAppointmentDetailModal'
import { DoctorAppointmentCancelModal } from '@/components/doctor/appointments/DoctorAppointmentCancelModal'

export const DoctorAppointmentPage: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const rawPage = searchParams.get('page')
  const parsedPage = rawPage ? parseInt(rawPage, 10) : 1
  const page = isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage

  const fromDate = searchParams.get('from_date') || ''
  const toDate = searchParams.get('to_date') || ''
  const search = searchParams.get('search') || ''

  const rawStatus = searchParams.get('status')
  const status: AppointmentStatusFilter =
    rawStatus === 'PENDING' ||
    rawStatus === 'CONFIRMED' ||
    rawStatus === 'COMPLETED' ||
    rawStatus === 'CANCELLED' ||
    rawStatus === 'NO_SHOW'
      ? rawStatus
      : 'ALL'

  // Data state
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  // Modals state
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<number | null>(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)

  const [cancellingAppointment, setCancellingAppointment] = useState<Appointment | null>(null)
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false)
  const [isCancelling, setIsCancelling] = useState(false)

  // Action loading state for row buttons
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null)

  // Local filter inputs
  const [searchInput, setSearchInput] = useState(search)
  const [fromDateInput, setFromDateInput] = useState(fromDate)
  const [toDateInput, setToDateInput] = useState(toDate)

  // Fetch appointments via DOCTOR API
  const loadData = useCallback(() => {
    setIsLoading(true)
    setError(null)

    appointmentApi
      .getDoctorAppointments({
        page,
        pageSize: 10,
        status,
        from_date: fromDate || undefined,
        to_date: toDate || undefined,
        search: search || undefined,
      })
      .then((result) => {
        setAppointments(result.appointments || [])
        setPagination(result.pagination || null)
      })
      .catch((err) => {
        const msg = extractErrorMessage(err, 'Không thể tải danh sách lịch hẹn của bạn!')
        setError(msg)
        toast.error(msg)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [page, status, fromDate, toDate, search])

  useEffect(() => {
    let ignore = false

    appointmentApi
      .getDoctorAppointments({
        page,
        pageSize: 10,
        status,
        from_date: fromDate || undefined,
        to_date: toDate || undefined,
        search: search || undefined,
      })
      .then((result) => {
        if (!ignore) {
          setAppointments(result.appointments || [])
          setPagination(result.pagination || null)
          setError(null)
          setIsLoading(false)
        }
      })
      .catch((err) => {
        if (!ignore) {
          const msg = extractErrorMessage(err, 'Không thể tải danh sách lịch hẹn của bạn!')
          setError(msg)
          toast.error(msg)
          setIsLoading(false)
        }
      })

    return () => {
      ignore = true
    }
  }, [page, status, fromDate, toDate, search])

  // Filter handlers
  const handlePageChange = (newPage: number) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      if (newPage > 1) {
        next.set('page', String(newPage))
      } else {
        next.delete('page')
      }
      return next
    })
  }

  const handleApplyFilter = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      if (searchInput.trim()) next.set('search', searchInput.trim())
      else next.delete('search')

      if (fromDateInput) next.set('from_date', fromDateInput)
      else next.delete('from_date')

      if (toDateInput) next.set('to_date', toDateInput)
      else next.delete('to_date')

      next.delete('page')
      return next
    })
  }

  const handleStatusChange = (newStatus: AppointmentStatusFilter) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      if (newStatus !== 'ALL') next.set('status', newStatus)
      else next.delete('status')
      next.delete('page')
      return next
    })
  }

  const handleResetFilter = () => {
    setSearchInput('')
    setFromDateInput('')
    setToDateInput('')
    setSearchParams({})
  }

  // Action handlers
  const handleUpdateStatus = async (
    appointment: Appointment,
    newStatus: UpdateAppointmentStatus
  ) => {
    setActionLoadingId(appointment.id)
    try {
      await appointmentApi.updateDoctorAppointmentStatus(appointment.id, newStatus)
      const label =
        newStatus === 'CONFIRMED'
          ? 'Đã xác nhận tiếp nhận'
          : newStatus === 'COMPLETED'
          ? 'Đã hoàn thành ca khám'
          : 'Đã đánh dấu vắng mặt'
      toast.success(`${label} cho bệnh nhân ${appointment.patient_name}!`)
      loadData()
      if (isDetailModalOpen) setIsDetailModalOpen(false)
    } catch (err: unknown) {
      toast.error(extractErrorMessage(err, 'Cập nhật trạng thái ca khám thất bại!'))
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleConfirmCancel = async (reason: string) => {
    if (!cancellingAppointment) return
    setIsCancelling(true)
    try {
      await appointmentApi.cancelDoctorAppointment(cancellingAppointment.id, reason)
      toast.success(`Đã hủy ca khám #${cancellingAppointment.id} thành công!`)
      setIsCancelModalOpen(false)
      setCancellingAppointment(null)
      loadData()
      if (isDetailModalOpen) setIsDetailModalOpen(false)
    } catch (err: unknown) {
      toast.error(extractErrorMessage(err, 'Hủy lịch hẹn thất bại!'))
    } finally {
      setIsCancelling(false)
    }
  }

  // Quick stat counts
  const totalCount = pagination?.total ?? appointments.length
  const pendingCount = appointments.filter((a) => a.status === 'PENDING').length
  const confirmedCount = appointments.filter((a) => a.status === 'CONFIRMED').length
  const completedCount = appointments.filter((a) => a.status === 'COMPLETED').length

  return (
    <div className="space-y-6">
      {/* ── 1. HEADER ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <CalendarClock className="size-6 text-teal-600 dark:text-teal-400" />
            <span>Danh sách Lịch hẹn Khám bệnh</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Quản lý bệnh nhân đăng ký khám thuộc ca trực của bạn, theo dõi tiến trình và hoàn tất ca khám
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={loadData}
          disabled={isLoading}
          className="self-start sm:self-auto cursor-pointer gap-2 text-xs"
        >
          <RefreshCw className={cn('size-3.5', isLoading && 'animate-spin')} />
          <span>Làm mới</span>
        </Button>
      </div>

      {/* ── 2. STAT CARDS ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-xl border border-border/80 bg-card p-3.5 sm:p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Tổng số ca hẹn</span>
            <div className="rounded-lg bg-teal-500/10 p-1.5 text-teal-600 dark:text-teal-400">
              <CalendarClock className="size-4" />
            </div>
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold text-foreground">{totalCount}</div>
          <p className="text-[11px] text-muted-foreground mt-0.5">Tất cả lịch khám của bạn</p>
        </div>

        <div className="rounded-xl border border-border/80 bg-card p-3.5 sm:p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Chờ xác nhận</span>
            <div className="rounded-lg bg-amber-500/10 p-1.5 text-amber-600 dark:text-amber-400">
              <Clock className="size-4" />
            </div>
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold text-amber-600 dark:text-amber-400">
            {pendingCount}
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">Cần tiếp nhận</p>
        </div>

        <div className="rounded-xl border border-border/80 bg-card p-3.5 sm:p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Đã xác nhận</span>
            <div className="rounded-lg bg-blue-500/10 p-1.5 text-blue-600 dark:text-blue-400">
              <CheckCircle2 className="size-4" />
            </div>
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold text-blue-600 dark:text-blue-400">
            {confirmedCount}
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">Sẵn sàng khám</p>
        </div>

        <div className="rounded-xl border border-border/80 bg-card p-3.5 sm:p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Đã khám xong</span>
            <div className="rounded-lg bg-emerald-500/10 p-1.5 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="size-4" />
            </div>
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {completedCount}
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">Đã hoàn thành</p>
        </div>
      </div>

      {/* ── 3. FILTER BAR ── */}
      <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-2xs space-y-3">
        {/* Status Tab Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-border/60">
          {(
            [
              { key: 'ALL', label: 'Tất cả trạng thái' },
              { key: 'PENDING', label: 'Chờ xác nhận' },
              { key: 'CONFIRMED', label: 'Đã xác nhận' },
              { key: 'COMPLETED', label: 'Đã khám xong' },
              { key: 'NO_SHOW', label: 'Vắng mặt' },
              { key: 'CANCELLED', label: 'Đã hủy' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleStatusChange(tab.key)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer',
                status === tab.key
                  ? 'bg-teal-600 text-white shadow-xs font-semibold'
                  : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Inputs & Date Range Filter */}
        <form onSubmit={handleApplyFilter} className="flex flex-wrap items-center gap-2.5">
          {/* Search box */}
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm theo tên bệnh nhân, số điện thoại..."
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-input bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
            />
          </div>

          {/* From Date */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground">Từ ngày:</span>
            <input
              type="date"
              value={fromDateInput}
              onChange={(e) => setFromDateInput(e.target.value)}
              className="h-9 px-2.5 rounded-xl border border-input bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
            />
          </div>

          {/* To Date */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground">Đến ngày:</span>
            <input
              type="date"
              value={toDateInput}
              onChange={(e) => setToDateInput(e.target.value)}
              className="h-9 px-2.5 rounded-xl border border-input bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
            />
          </div>

          <Button
            type="submit"
            size="sm"
            className="h-9 px-3.5 bg-teal-600 hover:bg-teal-700 text-white font-medium text-xs cursor-pointer gap-1.5"
          >
            <Filter className="size-3.5" />
            <span>Lọc kết quả</span>
          </Button>

          {(search || fromDate || toDate || status !== 'ALL') && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleResetFilter}
              className="h-9 px-2.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <RotateCcw className="size-3.5 mr-1" />
              <span>Xóa lọc</span>
            </Button>
          )}
        </form>
      </div>

      {/* ── 4. APPOINTMENT TABLE ── */}
      <div className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-2xs">
        {isLoading ? (
          <div className="p-12 text-center text-muted-foreground">
            <RefreshCw className="size-8 animate-spin mx-auto text-teal-600 mb-2" />
            <p className="text-sm">Đang tải danh sách ca khám...</p>
          </div>
        ) : error ? (
          <div className="p-6 text-center text-rose-600">
            <AlertCircle className="size-8 mx-auto mb-2 text-rose-500" />
            <p className="text-sm font-medium">{error}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={loadData}
              className="mt-3 cursor-pointer text-xs"
            >
              <span>Thử lại</span>
            </Button>
          </div>
        ) : appointments.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            <CalendarClock className="size-10 mx-auto mb-2 text-muted-foreground/60" />
            <p className="text-sm font-semibold text-foreground">Không có lịch hẹn nào</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Chưa có bệnh nhân nào đặt lịch khám theo bộ lọc hiện tại.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-border/80 bg-muted/40 font-semibold text-muted-foreground uppercase tracking-wider">
                  <th className="py-3 px-4">Mã #</th>
                  <th className="py-3 px-4">Bệnh nhân</th>
                  <th className="py-3 px-4">Ngày khám & Khung giờ</th>
                  <th className="py-3 px-4">Hình thức</th>
                  <th className="py-3 px-4">Lý do khám / Triệu chứng</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {appointments.map((apt) => {
                  const slotInfo = getTimeSlotInfo(apt.time_type)
                  const statusCfg = getStatusBadgeConfig(apt.status)
                  const typeCfg = getAppointmentTypeBadge(apt.appointment_type)
                  const isRowActionLoading = actionLoadingId === apt.id

                  return (
                    <tr key={apt.id} className="hover:bg-muted/30 transition-colors">
                      {/* Mã lịch hẹn */}
                      <td className="py-3 px-4 font-mono font-bold text-foreground">
                        #{apt.id}
                      </td>

                      {/* Bệnh nhân */}
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-bold text-foreground text-sm">{apt.patient_name}</p>
                          <p className="text-muted-foreground text-[11px] mt-0.5">
                            {apt.patient_phone} {apt.patient_gender ? `• ${apt.patient_gender}` : ''}
                          </p>
                        </div>
                      </td>

                      {/* Ngày & Khung giờ */}
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-semibold text-foreground">
                            {formatAppointmentDate(apt.date)}
                          </p>
                          <p className="text-muted-foreground text-[11px] mt-0.5 flex items-center gap-1">
                            <Clock className="size-3 text-teal-600" />
                            <span>
                              {apt.time_type} ({slotInfo?.time || 'N/A'})
                            </span>
                          </p>
                        </div>
                      </td>

                      {/* Hình thức khám */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${typeCfg.classes}`}
                        >
                          {apt.appointment_type === 'ONLINE' ? (
                            <Video className="size-3" />
                          ) : (
                            <Building className="size-3" />
                          )}
                          <span>{typeCfg.label}</span>
                        </span>
                      </td>

                      {/* Lý do khám / Triệu chứng */}
                      <td className="py-3 px-4 max-w-[200px]">
                        <p className="truncate text-foreground text-xs" title={apt.symptoms || ''}>
                          {apt.symptoms || 'Không có triệu chứng cụ thể'}
                        </p>
                      </td>

                      {/* Trạng thái */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${statusCfg.classes}`}
                        >
                          <span className={`size-1.5 rounded-full ${statusCfg.dotClass}`} />
                          <span>{statusCfg.label}</span>
                        </span>
                      </td>

                      {/* Thao tác */}
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5 flex-wrap">
                          {/* Nút xem chi tiết */}
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedAppointmentId(apt.id)
                              setIsDetailModalOpen(true)
                            }}
                            className="h-8 px-2 text-xs cursor-pointer text-muted-foreground hover:text-foreground"
                            title="Xem chi tiết ca khám"
                          >
                            <Eye className="size-3.5 mr-1" />
                            <span>Chi tiết</span>
                          </Button>

                          {/* Quick action: Xác nhận nếu PENDING */}
                          {apt.status === 'PENDING' && (
                            <Button
                              type="button"
                              size="sm"
                              disabled={isRowActionLoading}
                              onClick={() => handleUpdateStatus(apt, 'CONFIRMED')}
                              className="h-8 px-2.5 text-xs bg-teal-600 hover:bg-teal-700 text-white cursor-pointer font-medium"
                            >
                              <CheckCircle2 className="size-3.5 mr-1" />
                              <span>Xác nhận</span>
                            </Button>
                          )}

                          {/* Quick action: Bắt đầu khám nếu CONFIRMED */}
                          {apt.status === 'CONFIRMED' && (
                            <>
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => navigate(`/doctor/examination/${apt.id}`)}
                                className="h-8 px-2.5 text-xs bg-teal-600 hover:bg-teal-700 text-white cursor-pointer font-bold shadow-xs gap-1"
                                title="Mở phòng khám & Kê đơn thuốc"
                              >
                                <Stethoscope className="size-3.5" />
                                <span>Bắt đầu khám</span>
                              </Button>

                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                disabled={isRowActionLoading}
                                onClick={() => handleUpdateStatus(apt, 'NO_SHOW')}
                                className="h-8 px-2 text-xs text-amber-600 hover:text-amber-700 hover:bg-amber-500/10 cursor-pointer"
                                title="Đánh dấu bệnh nhân vắng mặt"
                              >
                                <UserX className="size-3.5 mr-0.5" />
                                <span className="hidden xl:inline">Vắng</span>
                              </Button>
                            </>
                          )}

                          {/* Phím tắt xem bệnh án & đơn thuốc nếu COMPLETED */}
                          {apt.status === 'COMPLETED' && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => navigate(`/doctor/examination/${apt.id}`)}
                              className="h-8 px-2.5 text-xs border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 cursor-pointer font-semibold gap-1"
                              title="Xem hồ sơ bệnh án & Đơn thuốc đã ký số"
                            >
                              <ShieldCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span>Xem bệnh án</span>
                            </Button>
                          )}

                          {/* Nút hủy ca */}
                          {(apt.status === 'PENDING' || apt.status === 'CONFIRMED') && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setCancellingAppointment(apt)
                                setIsCancelModalOpen(true)
                              }}
                              className="h-8 px-2 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-500/10 cursor-pointer"
                              title="Hủy lịch hẹn"
                            >
                              <Ban className="size-3.5" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── 5. PAGINATION ── */}
      {pagination && pagination.totalPages > 1 && (
        <Pagination
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          totalItems={pagination.total}
          pageSize={pagination.pageSize || 10}
          onPageChange={handlePageChange}
          itemLabel="lịch hẹn"
          className="rounded-2xl border border-border/80 shadow-2xs"
        />
      )}

      {/* ── 6. MODALS ── */}
      <DoctorAppointmentDetailModal
        isOpen={isDetailModalOpen}
        appointmentId={selectedAppointmentId}
        onClose={() => {
          setIsDetailModalOpen(false)
          setSelectedAppointmentId(null)
        }}
        onStatusUpdate={handleUpdateStatus}
        onCancelRequest={(apt) => {
          setCancellingAppointment(apt)
          setIsCancelModalOpen(true)
        }}
      />

      <DoctorAppointmentCancelModal
        isOpen={isCancelModalOpen}
        appointment={cancellingAppointment}
        isLoading={isCancelling}
        onClose={() => {
          setIsCancelModalOpen(false)
          setCancellingAppointment(null)
        }}
        onConfirm={handleConfirmCancel}
      />
    </div>
  )
}
