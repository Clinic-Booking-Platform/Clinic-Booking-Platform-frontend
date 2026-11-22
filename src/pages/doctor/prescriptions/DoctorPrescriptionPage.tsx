// ================= FILE: src/pages/doctor/prescriptions/DoctorPrescriptionPage.tsx =================
import React, { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Pill,
  Search,
  RefreshCw,
  ShieldCheck,
  Calendar,
  Clock,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Pagination } from '@/components/ui/pagination'
import { toast } from 'react-toastify'
import { cn } from 'cn'

import { medicalRecordApi } from '@/services/medical-record.api'
import type {
  MedicalRecordListItem,
  Pagination as MedicalRecordPagination,
} from '@/types/medical-record.types'
import {
  formatShortDate,
  formatTimeSlot,
  extractErrorMessage,
} from '@/components/medical-record/medical-record.utils'

import { DoctorPrescriptionModal } from '@/components/doctor/prescriptions/DoctorPrescriptionModal'

export const DoctorPrescriptionPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams()

  const rawPage = searchParams.get('page')
  const parsedPage = rawPage ? parseInt(rawPage, 10) : 1
  const page = isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage

  const search = searchParams.get('search') || ''
  const fromDate = searchParams.get('from_date') || ''
  const toDate = searchParams.get('to_date') || ''

  // Data state
  const [records, setRecords] = useState<MedicalRecordListItem[]>([])
  const [pagination, setPagination] = useState<MedicalRecordPagination | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Local filter
  const [searchInput, setSearchInput] = useState(search)

  // Prescription modal state
  const [activePrescription, setActivePrescription] = useState<{
    id: number
    code: string
    patientName: string
    isSigned: boolean
  } | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Load records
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
        setRecords(res.data?.records || [])
        if (res.data?.pagination) {
          setPagination(res.data.pagination)
        }
      })
      .catch((err) => {
        const msg = extractErrorMessage(err, 'Không thể tải danh sách đơn thuốc.')
        setError(msg)
        toast.error(msg)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [page, search, fromDate, toDate])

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
          setRecords(res.data?.records || [])
          if (res.data?.pagination) {
            setPagination(res.data.pagination)
          }
          setError(null)
          setIsLoading(false)
        }
      })
      .catch((err) => {
        if (!ignore) {
          const msg = extractErrorMessage(err, 'Không thể tải danh sách đơn thuốc.')
          setError(msg)
          toast.error(msg)
          setIsLoading(false)
        }
      })

    return () => {
      ignore = true
    }
  }, [page, search, fromDate, toDate])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams(searchParams)
    if (searchInput.trim()) {
      params.set('search', searchInput.trim())
    } else {
      params.delete('search')
    }
    params.set('page', '1')
    setSearchParams(params)
  }

  const handleOpenPrescription = (
    id: number,
    code: string,
    patientName: string,
    isSigned: boolean
  ) => {
    setActivePrescription({ id, code, patientName, isSigned })
    setIsModalOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="size-10 rounded-xl bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center shadow-xs">
            <Pill className="size-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Quản lý Đơn thuốc Y khoa
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Kê đơn, điều chỉnh liều lượng và hướng dẫn sử dụng thuốc theo từng hồ sơ bệnh án
            </p>
          </div>
        </div>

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
      </div>

      {/* 2. Filter Bar */}
      <div className="bg-card border border-border/70 rounded-xl p-4 shadow-xs">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm theo tên bệnh nhân, mã hồ sơ bệnh án, chẩn đoán..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-border bg-background text-foreground text-xs focus:ring-1 focus:ring-teal-500"
            />
          </div>
          <Button type="submit" size="sm" className="h-9 px-4 bg-teal-600 hover:bg-teal-700 text-white text-xs cursor-pointer">
            Tìm kiếm
          </Button>
        </form>
      </div>

      {/* 3. Table of Prescriptions / Medical Records */}
      <div className="bg-card border border-border/70 rounded-xl overflow-hidden shadow-xs">
        {isLoading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-muted-foreground">
            <Loader2 className="size-8 animate-spin text-teal-600" />
            <p className="text-xs">Đang tải danh sách hồ sơ đơn thuốc...</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center text-rose-500 space-y-2">
            <AlertCircle className="size-8 mx-auto" />
            <p className="font-medium text-sm">{error}</p>
            <Button variant="outline" size="sm" onClick={loadData} className="mt-2 text-xs">
              Thử lại
            </Button>
          </div>
        ) : records.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <div className="size-12 rounded-full bg-muted/60 text-muted-foreground mx-auto flex items-center justify-center">
              <Pill className="size-6" />
            </div>
            <p className="font-medium text-sm text-foreground">Chưa có hồ sơ bệnh án nào</p>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              Đơn thuốc được kê dựa trên hồ sơ bệnh án đã lập sau các ca khám bệnh.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border">
                <tr>
                  <th className="py-3 px-4 w-12 text-center">STT</th>
                  <th className="py-3 px-4">Mã hồ sơ</th>
                  <th className="py-3 px-4">Bệnh nhân</th>
                  <th className="py-3 px-4">Ngày khám</th>
                  <th className="py-3 px-4">Chẩn đoán</th>
                  <th className="py-3 px-4 text-center">Tình trạng bệnh án</th>
                  <th className="py-3 px-4 text-right">Đơn thuốc</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {records.map((item, index) => {
                  const isSigned = item.status === 'SIGNED'
                  const patientName = item.appointment?.patient_name || 'Bệnh nhân'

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
                          Ca khám #{item.appointment?.id}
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
                        <div className="font-medium text-foreground line-clamp-1 max-w-[220px]" title={item.diagnosis}>
                          {item.diagnosis || 'Chưa ghi nhận'}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-center">
                        {isSigned ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            <ShieldCheck className="size-3" />
                            Đã ký số
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                            Bản nháp
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <Button
                          size="sm"
                          variant={isSigned ? 'outline' : 'default'}
                          onClick={() =>
                            handleOpenPrescription(
                              item.id,
                              item.record_code,
                              patientName,
                              isSigned
                            )
                          }
                          className={cn(
                            'h-8 text-xs gap-1.5 cursor-pointer',
                            !isSigned &&
                              'bg-teal-600 hover:bg-teal-700 text-white shadow-xs'
                          )}
                        >
                          <Pill className="size-3" />
                          {isSigned ? 'Xem đơn thuốc' : 'Kê / Sửa đơn thuốc'}
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 4. Numbered Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="p-4 border-t border-border flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              Trang {page} / {pagination.totalPages} (Tổng {pagination.totalItems} đơn thuốc)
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

      {/* Prescription Modal */}
      {isModalOpen && (
        <DoctorPrescriptionModal
          isOpen={isModalOpen}
          medicalRecordId={activePrescription?.id || null}
          recordCode={activePrescription?.code}
          patientName={activePrescription?.patientName}
          isSigned={activePrescription?.isSigned}
          onClose={() => {
            setIsModalOpen(false)
            setActivePrescription(null)
          }}
          onSuccess={loadData}
        />
      )}
    </div>
  )
}
