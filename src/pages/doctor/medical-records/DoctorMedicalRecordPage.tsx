// ================= FILE: src/pages/doctor/medical-records/DoctorMedicalRecordPage.tsx =================
import React, { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import {
  FileText,
  AlertTriangle,
  Search,
  Filter,
  RefreshCw,
  Plus,
  Eye,
  Pill,
  ShieldCheck,
  Calendar,
  Clock,
  Loader2,
  Stethoscope,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Pagination } from '@/components/ui/pagination'
import { toast } from 'react-toastify'
import { cn } from 'cn'

import { medicalRecordApi } from '@/services/medical-record.api'
import type {
  MedicalRecordListItem,
  MedicalRecordDetail,
  Pagination as MedicalRecordPagination,
} from '@/types/medical-record.types'
import {
  formatShortDate,
  formatDateTime,
  formatTimeSlot,
  extractErrorMessage,
} from '@/components/medical-record/medical-record.utils'

import { DoctorMedicalRecordDetailModal } from '@/components/doctor/medical-records/DoctorMedicalRecordDetailModal'
import { DoctorMedicalRecordCreateModal } from '@/components/doctor/medical-records/DoctorMedicalRecordCreateModal'
import { DoctorPrescriptionModal } from '@/components/doctor/prescriptions/DoctorPrescriptionModal'

export const DoctorMedicalRecordPage: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const rawPage = searchParams.get('page')
  const parsedPage = rawPage ? parseInt(rawPage, 10) : 1
  const page = isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage

  const rawStatus = searchParams.get('status')
  const statusFilter: 'ALL' | 'DRAFT' | 'SIGNED' =
    rawStatus === 'DRAFT' || rawStatus === 'SIGNED' ? rawStatus : 'ALL'

  const search = searchParams.get('search') || ''
  const fromDate = searchParams.get('from_date') || ''
  const toDate = searchParams.get('to_date') || ''

  // Data state
  const [records, setRecords] = useState<MedicalRecordListItem[]>([])
  const [pagination, setPagination] = useState<MedicalRecordPagination | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filter input states
  const [searchInput, setSearchInput] = useState(search)
  const [fromDateInput, setFromDateInput] = useState(fromDate)
  const [toDateInput, setToDateInput] = useState(toDate)

  // Modals state
  const [selectedRecordId, setSelectedRecordId] = useState<number | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)

  const [editRecord, setEditRecord] = useState<MedicalRecordDetail | null>(null)
  const [createAppointmentId, setCreateAppointmentId] = useState<number | null>(
    searchParams.get('appointment_id') ? parseInt(searchParams.get('appointment_id')!, 10) : null
  )
  const [createPatientName, setCreatePatientName] = useState<string | null>(
    searchParams.get('patient') || null
  )
  const [isCreateOpen, setIsCreateOpen] = useState(
    Boolean(searchParams.get('appointment_id'))
  )

  // Prescription modal state
  const [prescriptionRecord, setPrescriptionRecord] = useState<{
    id: number
    code: string
    patientName: string
    isSigned: boolean
  } | null>(null)
  const [isPrescriptionOpen, setIsPrescriptionOpen] = useState(false)

  // Load records via DOCTOR API
  const loadData = useCallback(() => {
    setIsLoading(true)
    setError(null)

    medicalRecordApi
      .getDoctorMedicalRecords({
        page,
        pageSize: 10,
        search: search || undefined,
        from_date: fromDate || undefined,
        to_date: toDate || undefined,
      })
      .then((res) => {
        const rawList = res.data?.records || []
        // Client-side filter by status if specified
        const filteredList =
          statusFilter === 'ALL'
            ? rawList
            : rawList.filter((r) => r.status === statusFilter)

        setRecords(filteredList)
        if (res.data?.pagination) {
          setPagination({
            currentPage: res.data.pagination.currentPage || page,
            pageSize: res.data.pagination.pageSize || 10,
            totalItems: res.data.pagination.totalItems || filteredList.length,
            totalPages: res.data.pagination.totalPages || 1,
          })
        }
      })
      .catch((err) => {
        const msg = extractErrorMessage(err, 'Không thể tải danh sách hồ sơ bệnh án.')
        setError(msg)
        toast.error(msg)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [page, search, fromDate, toDate, statusFilter])

  useEffect(() => {
    let ignore = false

    medicalRecordApi
      .getDoctorMedicalRecords({
        page,
        pageSize: 10,
        search: search || undefined,
        from_date: fromDate || undefined,
        to_date: toDate || undefined,
      })
      .then((res) => {
        if (!ignore) {
          const rawList = res.data?.records || []
          const filteredList =
            statusFilter === 'ALL'
              ? rawList
              : rawList.filter((r) => r.status === statusFilter)

          setRecords(filteredList)
          if (res.data?.pagination) {
            setPagination({
              currentPage: res.data.pagination.currentPage || page,
              pageSize: res.data.pagination.pageSize || 10,
              totalItems: res.data.pagination.totalItems || filteredList.length,
              totalPages: res.data.pagination.totalPages || 1,
            })
          }
          setError(null)
          setIsLoading(false)
        }
      })
      .catch((err) => {
        if (!ignore) {
          const msg = extractErrorMessage(err, 'Không thể tải danh sách hồ sơ bệnh án.')
          setError(msg)
          toast.error(msg)
          setIsLoading(false)
        }
      })

    return () => {
      ignore = true
    }
  }, [page, search, fromDate, toDate, statusFilter])

  // Stats calculation
  const totalCount = records.length
  const draftCount = records.filter((r) => r.status === 'DRAFT').length
  const signedCount = records.filter((r) => r.status === 'SIGNED').length

  // Quick filter handlers
  const handleStatusChange = (status: 'ALL' | 'DRAFT' | 'SIGNED') => {
    const params = new URLSearchParams(searchParams)
    if (status === 'ALL') {
      params.delete('status')
    } else {
      params.set('status', status)
    }
    params.set('page', '1')
    setSearchParams(params)
  }

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams(searchParams)
    if (searchInput.trim()) {
      params.set('search', searchInput.trim())
    } else {
      params.delete('search')
    }
    if (fromDateInput) {
      params.set('from_date', fromDateInput)
    } else {
      params.delete('from_date')
    }
    if (toDateInput) {
      params.set('to_date', toDateInput)
    } else {
      params.delete('to_date')
    }
    params.set('page', '1')
    setSearchParams(params)
  }

  const handleResetFilters = () => {
    setSearchInput('')
    setFromDateInput('')
    setToDateInput('')
    setSearchParams(new URLSearchParams())
  }

  // Open detail modal
  const handleOpenDetail = (id: number) => {
    setSelectedRecordId(id)
    setIsDetailOpen(true)
  }

  // Open prescription modal
  const handleOpenPrescription = (
    id: number,
    code: string,
    patientName: string,
    isSigned: boolean
  ) => {
    setPrescriptionRecord({ id, code, patientName, isSigned })
    setIsPrescriptionOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="size-10 rounded-xl bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center shadow-xs">
              <FileText className="size-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                Hồ sơ Bệnh án Điện tử
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                Quản lý hồ sơ bệnh án theo ca khám chuyên môn, ghi nhận chẩn đoán và ký số điện tử
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadData}
            disabled={isLoading}
            className="h-9 gap-1.5 text-xs cursor-pointer"
          >
            <RefreshCw className={cn('size-3.5', isLoading && 'animate-spin')} />
            Làm mới
          </Button>

          <Button
            size="sm"
            onClick={() => {
              setEditRecord(null)
              setIsCreateOpen(true)
            }}
            className="h-9 gap-1.5 text-xs bg-teal-600 hover:bg-teal-700 text-white cursor-pointer shadow-xs"
          >
            <Plus className="size-3.5" />
            Lập hồ sơ bệnh án mới
          </Button>
        </div>
      </div>

      {/* 2. Quick Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-card border border-border/70 flex items-center gap-3.5 shadow-xs">
          <div className="size-10 rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
            <FileText className="size-5" />
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Tổng số hồ sơ</div>
            <div className="text-xl font-bold text-foreground mt-0.5">{totalCount}</div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-card border border-border/70 flex items-center gap-3.5 shadow-xs">
          <div className="size-10 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="size-5" />
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Bản nháp (Chờ ký số)</div>
            <div className="text-xl font-bold text-amber-600 dark:text-amber-400 mt-0.5">
              {draftCount}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-card border border-border/70 flex items-center gap-3.5 shadow-xs">
          <div className="size-10 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="size-5" />
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Đã hoàn tất & Ký số</div>
            <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {signedCount}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Filter Bar & Status Tabs */}
      <div className="bg-card border border-border/70 rounded-xl p-4 space-y-4 shadow-xs">
        {/* Status Pills */}
        <div className="flex flex-wrap items-center gap-2 border-b border-border/60 pb-3">
          <button
            type="button"
            onClick={() => handleStatusChange('ALL')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer',
              statusFilter === 'ALL'
                ? 'bg-teal-600 text-white font-semibold shadow-xs'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            Tất cả hồ sơ
          </button>
          <button
            type="button"
            onClick={() => handleStatusChange('DRAFT')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5',
              statusFilter === 'DRAFT'
                ? 'bg-amber-600 text-white font-semibold shadow-xs'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <AlertTriangle className="size-3" />
            Bản nháp (Chờ ký)
          </button>
          <button
            type="button"
            onClick={() => handleStatusChange('SIGNED')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5',
              statusFilter === 'SIGNED'
                ? 'bg-emerald-600 text-white font-semibold shadow-xs'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <ShieldCheck className="size-3" />
            Đã ký số
          </button>
        </div>

        {/* Search & Date Filter Form */}
        <form onSubmit={handleFilterSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-5 relative">
            <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm theo tên bệnh nhân, mã bệnh án, chẩn đoán..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-border bg-background text-foreground text-xs focus:ring-1 focus:ring-teal-500"
            />
          </div>

          <div className="sm:col-span-3">
            <input
              type="date"
              value={fromDateInput}
              onChange={(e) => setFromDateInput(e.target.value)}
              placeholder="Từ ngày"
              className="w-full h-9 px-3 rounded-lg border border-border bg-background text-foreground text-xs focus:ring-1 focus:ring-teal-500"
            />
          </div>

          <div className="sm:col-span-3">
            <input
              type="date"
              value={toDateInput}
              onChange={(e) => setToDateInput(e.target.value)}
              placeholder="Đến ngày"
              className="w-full h-9 px-3 rounded-lg border border-border bg-background text-foreground text-xs focus:ring-1 focus:ring-teal-500"
            />
          </div>

          <div className="sm:col-span-1 flex items-center gap-2">
            <Button type="submit" size="sm" className="h-9 w-full bg-teal-600 hover:bg-teal-700 text-white text-xs cursor-pointer">
              <Filter className="size-3.5" />
            </Button>
          </div>
        </form>
      </div>

      {/* 4. Medical Records Table */}
      <div className="bg-card border border-border/70 rounded-xl overflow-hidden shadow-xs">
        {isLoading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-muted-foreground">
            <Loader2 className="size-8 animate-spin text-teal-600" />
            <p className="text-xs">Đang tải danh sách hồ sơ bệnh án...</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center text-rose-500 space-y-2">
            <AlertTriangle className="size-8 mx-auto" />
            <p className="font-medium text-sm">{error}</p>
            <Button variant="outline" size="sm" onClick={loadData} className="mt-2 text-xs">
              Thử lại
            </Button>
          </div>
        ) : records.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <div className="size-12 rounded-full bg-muted/60 text-muted-foreground mx-auto flex items-center justify-center">
              <FileText className="size-6" />
            </div>
            <p className="font-medium text-sm text-foreground">Không tìm thấy hồ sơ bệnh án nào</p>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              Không có dữ liệu phù hợp với điều kiện tìm kiếm. Hãy thử đổi bộ lọc hoặc lập hồ sơ mới.
            </p>
            {(search || fromDate || toDate || statusFilter !== 'ALL') && (
              <Button variant="outline" size="sm" onClick={handleResetFilters} className="text-xs cursor-pointer">
                Đặt lại bộ lọc
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border">
                <tr>
                  <th className="py-3 px-4 w-12 text-center">STT</th>
                  <th className="py-3 px-4">Mã bệnh án</th>
                  <th className="py-3 px-4">Bệnh nhân</th>
                  <th className="py-3 px-4">Ca khám</th>
                  <th className="py-3 px-4">Chẩn đoán</th>
                  <th className="py-3 px-4">Ngày tạo</th>
                  <th className="py-3 px-4 text-center">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {records.map((item, index) => {
                  const isSigned = item.status === 'SIGNED'
                  const patientName =
                    item.appointment?.patient_name || 'Bệnh nhân'

                  return (
                    <tr key={item.id} className="hover:bg-muted/20 transition-colors">
                      <td className="py-3 px-4 text-center text-muted-foreground font-medium">
                        {(page - 1) * 10 + index + 1}
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-teal-600 dark:text-teal-400">
                          {item.record_code}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-semibold text-foreground">{patientName}</div>
                        <div className="text-[11px] text-muted-foreground">
                          Mã ca khám: #{item.appointment?.id}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-muted-foreground">
                        <div className="flex items-center gap-1 font-medium text-foreground">
                          <Calendar className="size-3 text-muted-foreground" />
                          {formatShortDate(item.appointment?.date)}
                        </div>
                        <div className="flex items-center gap-1 text-[11px]">
                          <Clock className="size-3 text-muted-foreground" />
                          {formatTimeSlot(item.appointment?.time_type)}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-medium text-foreground line-clamp-1 max-w-[200px]" title={item.diagnosis}>
                          {item.diagnosis || 'Chưa ghi nhận'}
                        </div>
                        {item.re_examination_date && (
                          <div className="text-[11px] text-amber-600 dark:text-amber-400">
                            Tái khám: {formatShortDate(item.re_examination_date)}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 text-muted-foreground">
                        {formatDateTime(item.created_at)}
                      </td>

                      <td className="py-3 px-4 text-center">
                        {isSigned ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            <ShieldCheck className="size-3" />
                            Đã ký số
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                            <AlertTriangle className="size-3" />
                            Bản nháp
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Nút vào phòng khám nếu còn là bản nháp */}
                          {!isSigned && item.appointment?.id && (
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => navigate(`/doctor/examination/${item.appointment.id}`)}
                              className="h-7 px-2.5 text-xs bg-teal-600 hover:bg-teal-700 text-white cursor-pointer font-medium gap-1"
                              title="Mở phòng khám để tiếp tục ghi nhận & ký số"
                            >
                              <Stethoscope className="size-3" />
                              <span>Tiếp tục khám</span>
                            </Button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleOpenDetail(item.id)}
                            className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                            title="Xem chi tiết bệnh án"
                          >
                            <Eye className="size-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleOpenPrescription(
                                item.id,
                                item.record_code,
                                patientName,
                                isSigned
                              )
                            }
                            className="p-1.5 rounded-lg text-teal-600 hover:bg-teal-500/10 transition-colors cursor-pointer"
                            title="Kê / Xem đơn thuốc"
                          >
                            <Pill className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 5. Numbered Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="p-4 border-t border-border flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              Trang {page} / {pagination.totalPages} (Tổng {pagination.totalItems} hồ sơ)
            </span>
            <Pagination
              currentPage={page}
              totalPages={pagination.totalPages}
              onPageChange={(newPage) => {
                const params = new URLSearchParams(searchParams)
                params.set('page', String(newPage))
                setSearchParams(params)
              }}
            />
          </div>
        )}
      </div>

      {/* Modals */}
      {isDetailOpen && (
        <DoctorMedicalRecordDetailModal
          isOpen={isDetailOpen}
          recordId={selectedRecordId}
          onClose={() => setIsDetailOpen(false)}
          onOpenEdit={(rec) => {
            setEditRecord(rec)
            setIsCreateOpen(true)
          }}
          onOpenPrescription={(id, code, name, signed) => {
            handleOpenPrescription(id, code, name, signed)
          }}
          onRecordUpdated={loadData}
        />
      )}

      {isCreateOpen && (
        <DoctorMedicalRecordCreateModal
          isOpen={isCreateOpen}
          onClose={() => {
            setIsCreateOpen(false)
            setCreateAppointmentId(null)
            setCreatePatientName(null)
            setEditRecord(null)
          }}
          onSuccess={() => {
            loadData()
          }}
          editRecord={editRecord}
          appointmentId={createAppointmentId}
          patientName={createPatientName}
        />
      )}

      {isPrescriptionOpen && (
        <DoctorPrescriptionModal
          isOpen={isPrescriptionOpen}
          medicalRecordId={prescriptionRecord?.id || null}
          recordCode={prescriptionRecord?.code}
          patientName={prescriptionRecord?.patientName}
          isSigned={prescriptionRecord?.isSigned}
          onClose={() => setIsPrescriptionOpen(false)}
          onSuccess={loadData}
        />
      )}
    </div>
  )
}
