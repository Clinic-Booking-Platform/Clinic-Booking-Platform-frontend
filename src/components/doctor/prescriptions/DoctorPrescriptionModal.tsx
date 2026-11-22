// ================= FILE: src/components/doctor/prescriptions/DoctorPrescriptionModal.tsx =================
import React, { useState, useEffect } from 'react'
import {
  X,
  Pill,
  Plus,
  Trash2,
  Save,
  Loader2,
  Printer,
  ShieldCheck,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'react-toastify'
import { medicalRecordApi } from '@/services/medical-record.api'
import type { PrescriptionItemDto } from '@/types/medical-record.types'
import { extractErrorMessage } from '@/components/medical-record/medical-record.utils'

interface DoctorPrescriptionModalProps {
  isOpen: boolean
  medicalRecordId: number | null
  recordCode?: string
  patientName?: string
  isSigned?: boolean
  onClose: () => void
  onSuccess?: () => void
}

const COMMON_UNITS = ['Viên', 'Gói', 'Hộp', 'Chai', 'Ống', 'Tuýp', 'Lọ', 'Vỉ']

export const DoctorPrescriptionModal: React.FC<DoctorPrescriptionModalProps> = ({
  isOpen,
  medicalRecordId,
  recordCode,
  patientName,
  isSigned = false,
  onClose,
  onSuccess,
}) => {
  const [items, setItems] = useState<PrescriptionItemDto[]>([])
  const [hasExistingPrescription, setHasExistingPrescription] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Reset state during render when medicalRecordId changes
  const [prevRecordId, setPrevRecordId] = useState<number | null>(null)
  if (medicalRecordId !== prevRecordId) {
    setPrevRecordId(medicalRecordId)
    setItems([])
    setHasExistingPrescription(false)
    setError(null)
  }

  // Fetch current prescription for this medical record
  useEffect(() => {
    if (!isOpen || !medicalRecordId) return

    let isMounted = true

    medicalRecordApi
      .getDoctorPrescription(medicalRecordId)
      .then((res) => {
        if (!isMounted) return
        const presItems = res.data?.prescriptions || []
        if (presItems.length > 0) {
          setHasExistingPrescription(true)
          setItems(
            presItems.map((p) => ({
              medicine_name: p.medicine_name,
              dosage: p.dosage,
              quantity: p.quantity,
              unit: p.unit,
              instructions: p.instructions || '',
            }))
          )
        } else {
          setHasExistingPrescription(false)
          // Start with one empty row if editable
          setItems([
            {
              medicine_name: '',
              dosage: '',
              quantity: 10,
              unit: 'Viên',
              instructions: '',
            },
          ])
        }
        setIsLoading(false)
      })
      .catch(() => {
        if (!isMounted) return
        // No prescription yet
        setHasExistingPrescription(false)
        setItems([
          {
            medicine_name: '',
            dosage: '',
            quantity: 10,
            unit: 'Viên',
            instructions: '',
          },
        ])
        setIsLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [isOpen, medicalRecordId])

  if (!isOpen) return null

  // Add empty row
  const handleAddRow = () => {
    setItems((prev) => [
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

  // Remove row
  const handleRemoveRow = (index: number) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index))
  }

  // Update item field
  const handleItemChange = (
    index: number,
    field: keyof PrescriptionItemDto,
    val: string | number
  ) => {
    setItems((prev) => {
      const copy = [...prev]
      copy[index] = { ...copy[index], [field]: val }
      return copy
    })
  }

  // Save prescription
  const handleSave = async () => {
    if (!medicalRecordId) return

    // Validation
    const validItems = items.filter((i) => i.medicine_name.trim())
    if (validItems.length === 0) {
      toast.error('Vui lòng nhập ít nhất một loại thuốc!')
      return
    }

    for (let i = 0; i < validItems.length; i++) {
      if (!validItems[i].dosage.trim()) {
        toast.error(`Vui lòng nhập liều dùng cho thuốc #${i + 1} (${validItems[i].medicine_name})!`)
        return
      }
      if (!validItems[i].quantity || validItems[i].quantity <= 0) {
        toast.error(`Số lượng cho thuốc #${i + 1} phải lớn hơn 0!`)
        return
      }
    }

    setIsSaving(true)
    try {
      const payload = {
        items: validItems.map((item) => ({
          medicine_name: item.medicine_name.trim(),
          dosage: item.dosage.trim(),
          quantity: Number(item.quantity),
          unit: item.unit.trim() || 'Viên',
          instructions: item.instructions?.trim() || undefined,
        })),
      }

      if (hasExistingPrescription) {
        await medicalRecordApi.updateDoctorPrescription(medicalRecordId, payload)
        toast.success('Cập nhật đơn thuốc thành công!')
      } else {
        await medicalRecordApi.createDoctorPrescription(medicalRecordId, payload)
        toast.success('Kê đơn thuốc thành công!')
      }

      if (onSuccess) onSuccess()
      onClose()
    } catch (err) {
      const msg = extractErrorMessage(err, 'Lưu đơn thuốc thất bại!')
      toast.error(msg)
    } finally {
      setIsSaving(false)
    }
  }

  // Print prescription
  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden text-card-foreground">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Pill className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg text-foreground">
                  Đơn thuốc Khám bệnh
                </h3>
                {recordCode && (
                  <span className="text-xs px-2.5 py-0.5 rounded-full font-mono font-medium bg-muted text-muted-foreground border border-border">
                    {recordCode}
                  </span>
                )}
                {isSigned && (
                  <span className="flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    <ShieldCheck className="size-3" />
                    ĐÃ KÝ SỐ (CHỈ XEM)
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Bệnh nhân: <span className="font-semibold text-foreground">{patientName || 'N/A'}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint}
              disabled={isLoading || items.length === 0}
              className="hidden sm:flex items-center gap-1.5 h-8 text-xs cursor-pointer"
            >
              <Printer className="size-3.5" />
              In đơn thuốc
            </Button>
            <button
              onClick={onClose}
              className="size-8 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        {/* Prescription Table Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4 text-xs">
          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-muted-foreground">
              <Loader2 className="size-8 animate-spin text-teal-600" />
              <p className="text-xs">Đang tải danh sách đơn thuốc...</p>
            </div>
          ) : error ? (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 text-center">
              {error}
            </div>
          ) : (
            <>
              {isSigned && (
                <div className="p-3 rounded-xl bg-muted/40 border border-border text-muted-foreground flex items-center gap-2">
                  <ShieldCheck className="size-4 text-emerald-600 shrink-0" />
                  <span>
                    Bệnh án đã được đóng và ký số. Đơn thuốc ở chế độ chỉ đọc để đảm bảo tính pháp lý.
                  </span>
                </div>
              )}

              <div className="border border-border rounded-xl overflow-hidden shadow-xs">
                <table className="w-full text-left">
                  <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border">
                    <tr>
                      <th className="py-2.5 px-3 w-10 text-center">#</th>
                      <th className="py-2.5 px-3 min-w-[200px]">Tên thuốc</th>
                      <th className="py-2.5 px-3 min-w-[150px]">Liều dùng</th>
                      <th className="py-2.5 px-3 w-20 text-center">Số lượng</th>
                      <th className="py-2.5 px-3 w-24 text-center">Đơn vị</th>
                      <th className="py-2.5 px-3 min-w-[200px]">Cách dùng & Chỉ dẫn</th>
                      {!isSigned && <th className="py-2.5 px-3 w-12 text-center"></th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {items.map((row, idx) => (
                      <tr key={idx} className="hover:bg-muted/20">
                        <td className="py-2.5 px-3 text-center text-muted-foreground font-medium">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 px-3">
                          {isSigned ? (
                            <span className="font-semibold text-foreground">{row.medicine_name}</span>
                          ) : (
                            <input
                              type="text"
                              value={row.medicine_name}
                              onChange={(e) => handleItemChange(idx, 'medicine_name', e.target.value)}
                              placeholder="VD: Augmentin 1g"
                              className="w-full h-8 px-2 rounded-md border border-border bg-background text-foreground text-xs focus:ring-1 focus:ring-teal-500"
                            />
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          {isSigned ? (
                            <span>{row.dosage}</span>
                          ) : (
                            <input
                              type="text"
                              value={row.dosage}
                              onChange={(e) => handleItemChange(idx, 'dosage', e.target.value)}
                              placeholder="VD: 1 viên/lần, ngày 2 lần"
                              className="w-full h-8 px-2 rounded-md border border-border bg-background text-foreground text-xs focus:ring-1 focus:ring-teal-500"
                            />
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          {isSigned ? (
                            <span className="font-bold text-teal-600 dark:text-teal-400">
                              {row.quantity}
                            </span>
                          ) : (
                            <input
                              type="number"
                              min={1}
                              value={row.quantity}
                              onChange={(e) =>
                                handleItemChange(idx, 'quantity', parseInt(e.target.value, 10) || 1)
                              }
                              className="w-16 h-8 px-2 text-center rounded-md border border-border bg-background text-foreground text-xs font-semibold focus:ring-1 focus:ring-teal-500"
                            />
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          {isSigned ? (
                            <span>{row.unit}</span>
                          ) : (
                            <select
                              value={row.unit}
                              onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                              className="h-8 px-2 rounded-md border border-border bg-background text-foreground text-xs focus:ring-1 focus:ring-teal-500 cursor-pointer"
                            >
                              {COMMON_UNITS.map((u) => (
                                <option key={u} value={u}>
                                  {u}
                                </option>
                              ))}
                            </select>
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          {isSigned ? (
                            <span className="text-muted-foreground">{row.instructions || 'Theo chỉ dẫn'}</span>
                          ) : (
                            <input
                              type="text"
                              value={row.instructions || ''}
                              onChange={(e) => handleItemChange(idx, 'instructions', e.target.value)}
                              placeholder="Uống sau khi ăn sáng và tối..."
                              className="w-full h-8 px-2 rounded-md border border-border bg-background text-foreground text-xs focus:ring-1 focus:ring-teal-500"
                            />
                          )}
                        </td>
                        {!isSigned && (
                          <td className="py-2.5 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveRow(idx)}
                              disabled={items.length <= 1}
                              className="text-muted-foreground hover:text-rose-500 transition-colors p-1 rounded-md disabled:opacity-30 cursor-pointer"
                              title="Xóa loại thuốc này"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {!isSigned && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddRow}
                  className="gap-1.5 h-8 text-xs cursor-pointer text-teal-600 hover:bg-teal-500/10 border-teal-500/30"
                >
                  <Plus className="size-3.5" />
                  Thêm loại thuốc khác
                </Button>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border bg-muted/20 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isSaving} className="cursor-pointer">
            Đóng
          </Button>

          {!isSigned && (
            <Button
              size="sm"
              onClick={handleSave}
              disabled={isSaving || isLoading}
              className="bg-teal-600 hover:bg-teal-700 text-white gap-1.5 cursor-pointer shadow-xs"
            >
              {isSaving ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Save className="size-3.5" />
              )}
              {hasExistingPrescription ? 'Lưu cập nhật đơn thuốc' : 'Lưu đơn thuốc'}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
