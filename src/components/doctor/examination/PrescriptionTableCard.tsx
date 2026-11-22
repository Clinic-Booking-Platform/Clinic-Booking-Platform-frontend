// ================= FILE: src/components/doctor/examination/PrescriptionTableCard.tsx =================
import React, { useState } from 'react'
import {
  Pill,
  Plus,
  Trash2,
  Sparkles,
  ChevronDown,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { PrescriptionItemDto } from '@/types/medical-record.types'
import {
  SAMPLE_MEDICINES,
  MEDICINE_UNITS,
  type SampleMedicine,
} from './examination.constants'

interface PrescriptionTableCardProps {
  items: PrescriptionItemDto[]
  isReadOnly: boolean
  onAddItem: () => void
  onRemoveItem: (index: number) => void
  onChangeItem: (index: number, field: keyof PrescriptionItemDto, value: string | number) => void
  onAddSampleMedicine: (sample: SampleMedicine) => void
}

export const PrescriptionTableCard: React.FC<PrescriptionTableCardProps> = ({
  items,
  isReadOnly,
  onAddItem,
  onRemoveItem,
  onChangeItem,
  onAddSampleMedicine,
}) => {
  const [showSampleDropdown, setShowSampleDropdown] = useState(false)

  return (
    <div className="bg-card border border-border rounded-2xl p-5 shadow-xs space-y-4">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Pill className="size-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
              <span>Đơn thuốc Khám bệnh (Prescription)</span>
              <span className="text-[11px] font-normal text-muted-foreground">
                ({items.length} loại thuốc)
              </span>
            </h3>
            <p className="text-[11px] text-muted-foreground">
              Kê đơn thuốc điện tử, hướng dẫn liều dùng và thời gian điều trị cho bệnh nhân
            </p>
          </div>
        </div>

        {/* Buttons: Quick sample & Add row */}
        {!isReadOnly && (
          <div className="flex items-center gap-2 relative">
            {/* Quick Sample Button */}
            <div className="relative">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowSampleDropdown(!showSampleDropdown)}
                className="h-8 px-2.5 text-xs gap-1 cursor-pointer font-medium text-teal-600 dark:text-teal-400 border-teal-500/30 hover:bg-teal-500/10"
              >
                <Sparkles className="size-3" />
                <span>Thuốc mẫu</span>
                <ChevronDown className="size-3 ml-0.5" />
              </Button>

              {/* Sample medicines dropdown */}
              {showSampleDropdown && (
                <div className="absolute right-0 top-full mt-1 z-30 w-72 bg-card border border-border rounded-xl shadow-xl p-2 max-h-64 overflow-y-auto space-y-1 animate-in fade-in zoom-in-95">
                  <p className="text-[10px] text-muted-foreground font-semibold px-2 py-1">
                    Chọn nhanh thuốc điều trị:
                  </p>
                  {SAMPLE_MEDICINES.map((med, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        onAddSampleMedicine(med)
                        setShowSampleDropdown(false)
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-muted text-xs transition-colors cursor-pointer group"
                    >
                      <div className="font-semibold text-foreground group-hover:text-teal-600 dark:group-hover:text-teal-400">
                        {med.name}
                      </div>
                      <div className="text-[11px] text-muted-foreground truncate">
                        {med.dosage} • {med.quantity} {med.unit}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Add blank row button */}
            <Button
              type="button"
              size="sm"
              onClick={onAddItem}
              className="h-8 px-3 text-xs gap-1.5 bg-teal-600 hover:bg-teal-700 text-white cursor-pointer font-medium"
            >
              <Plus className="size-3.5" />
              <span>Thêm thuốc</span>
            </Button>
          </div>
        )}
      </div>

      {/* Prescription Table */}
      {items.length > 0 ? (
        <div className="border border-border/80 rounded-xl overflow-x-auto text-xs">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead className="bg-muted/50 text-muted-foreground font-semibold border-b border-border/80">
              <tr>
                <th className="py-2.5 px-3 w-10 text-center">STT</th>
                <th className="py-2.5 px-3 w-[28%]">Tên thuốc & Hàm lượng</th>
                <th className="py-2.5 px-3 w-[20%]">Liều dùng</th>
                <th className="py-2.5 px-3 w-[12%] text-center">Số lượng</th>
                <th className="py-2.5 px-3 w-[12%] text-center">Đơn vị</th>
                <th className="py-2.5 px-3">Hướng dẫn cách dùng</th>
                {!isReadOnly && <th className="py-2.5 px-3 w-12 text-center">Xóa</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {items.map((item, idx) => (
                <tr key={idx} className="hover:bg-muted/20 transition-colors">
                  {/* STT */}
                  <td className="py-2.5 px-3 text-center text-muted-foreground font-mono font-medium">
                    {idx + 1}
                  </td>

                  {/* Tên thuốc */}
                  <td className="py-2 px-3">
                    {isReadOnly ? (
                      <span className="font-semibold text-foreground">
                        {item.medicine_name}
                      </span>
                    ) : (
                      <input
                        type="text"
                        value={item.medicine_name}
                        onChange={(e) => onChangeItem(idx, 'medicine_name', e.target.value)}
                        placeholder="VD: Paracetamol 500mg"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-teal-500/40"
                      />
                    )}
                  </td>

                  {/* Liều dùng */}
                  <td className="py-2 px-3">
                    {isReadOnly ? (
                      <span className="text-foreground">{item.dosage}</span>
                    ) : (
                      <input
                        type="text"
                        value={item.dosage}
                        onChange={(e) => onChangeItem(idx, 'dosage', e.target.value)}
                        placeholder="VD: 1 viên x 2 lần/ngày"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-1 focus:ring-teal-500/40"
                      />
                    )}
                  </td>

                  {/* Số lượng */}
                  <td className="py-2 px-3 text-center">
                    {isReadOnly ? (
                      <span className="font-mono font-bold text-teal-600 dark:text-teal-400">
                        {item.quantity}
                      </span>
                    ) : (
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          onChangeItem(idx, 'quantity', Math.max(1, parseInt(e.target.value, 10) || 1))
                        }
                        className="w-16 px-2 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs text-center font-mono font-bold focus:outline-none focus:ring-1 focus:ring-teal-500/40"
                      />
                    )}
                  </td>

                  {/* Đơn vị */}
                  <td className="py-2 px-3 text-center">
                    {isReadOnly ? (
                      <span className="text-muted-foreground">{item.unit}</span>
                    ) : (
                      <select
                        value={item.unit}
                        onChange={(e) => onChangeItem(idx, 'unit', e.target.value)}
                        className="px-2 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-1 focus:ring-teal-500/40 cursor-pointer"
                      >
                        {MEDICINE_UNITS.map((unit) => (
                          <option key={unit} value={unit}>
                            {unit}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>

                  {/* Hướng dẫn cách dùng */}
                  <td className="py-2 px-3">
                    {isReadOnly ? (
                      <span className="text-muted-foreground">
                        {item.instructions || 'Theo chỉ dẫn của bác sĩ'}
                      </span>
                    ) : (
                      <input
                        type="text"
                        value={item.instructions || ''}
                        onChange={(e) => onChangeItem(idx, 'instructions', e.target.value)}
                        placeholder="VD: Uống sau bữa ăn sáng và tối..."
                        className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-1 focus:ring-teal-500/40"
                      />
                    )}
                  </td>

                  {/* Thao tác xóa */}
                  {!isReadOnly && (
                    <td className="py-2 px-3 text-center">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onRemoveItem(idx)}
                        className="size-7 p-0 text-muted-foreground hover:text-rose-600 hover:bg-rose-500/10 cursor-pointer rounded-md"
                        title="Xóa loại thuốc này"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-6 rounded-xl border border-dashed border-border text-center text-muted-foreground text-xs space-y-1.5">
          <Pill className="size-6 mx-auto text-muted-foreground/60 mb-1" />
          <p className="font-medium">Chưa có đơn thuốc nào trong ca khám</p>
          {!isReadOnly && (
            <p className="text-[11px] text-muted-foreground/80">
              Nhấn nút &quot;Thêm thuốc&quot; hoặc &quot;Thuốc mẫu&quot; ở trên để kê đơn cho bệnh nhân
            </p>
          )}
        </div>
      )}
    </div>
  )
}
