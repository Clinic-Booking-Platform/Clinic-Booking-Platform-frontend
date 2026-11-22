// ================= FILE: src/components/doctor/examination/ClinicalExamCard.tsx =================
import React, { useState } from 'react'
import {
  Stethoscope,
  FileCheck2,
  Bookmark,
  ChevronDown,
  Sparkles,
} from 'lucide-react'
import { COMMON_ICD10_LIST, type CommonICD10 } from './examination.constants'

export interface ClinicalExamData {
  symptoms: string
  clinical_examination: string
  diagnosis: string
  icd10_code: string
  icd10_name: string
}

interface ClinicalExamCardProps {
  data: ClinicalExamData
  isReadOnly: boolean
  onChange: (field: keyof ClinicalExamData, value: string) => void
}

export const ClinicalExamCard: React.FC<ClinicalExamCardProps> = ({
  data,
  isReadOnly,
  onChange,
}) => {
  const [showIcdSuggestions, setShowIcdSuggestions] = useState(false)

  const handleSelectICD = (item: CommonICD10) => {
    onChange('icd10_code', item.code)
    onChange('icd10_name', item.name)
    // If diagnosis is empty or default, set diagnosis to item name
    if (
      !data.diagnosis.trim() ||
      data.diagnosis === 'Đang thăm khám lâm sàng' ||
      data.diagnosis === 'Chưa có kết luận chẩn đoán'
    ) {
      onChange('diagnosis', item.name)
    }
    setShowIcdSuggestions(false)
  }

  return (
    <div className="bg-card border border-border rounded-2xl p-5 shadow-xs space-y-4">
      {/* Title */}
      <div className="flex items-center gap-2">
        <div className="size-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
          <Stethoscope className="size-4" />
        </div>
        <div>
          <h3 className="font-bold text-sm text-foreground">
            Khám lâm sàng & Chẩn đoán Bệnh
          </h3>
          <p className="text-[11px] text-muted-foreground">
            Ghi nhận triệu chứng, khám thực thể và chốt chẩn đoán xác định theo phân loại ICD-10
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {/* Triệu chứng lâm sàng */}
        <div className="space-y-1.5">
          <label className="font-semibold text-foreground flex items-center justify-between">
            <span>Triệu chứng lâm sàng / Diễn biến bệnh</span>
            <span className="text-[10px] text-muted-foreground">Ghi nhận từ bệnh nhân</span>
          </label>
          {isReadOnly ? (
            <div className="p-3 rounded-xl bg-muted/30 border border-border/60 text-xs min-h-[80px] whitespace-pre-wrap text-foreground">
              {data.symptoms || 'Không ghi nhận triệu chứng đặc biệt'}
            </div>
          ) : (
            <textarea
              rows={3}
              value={data.symptoms}
              onChange={(e) => onChange('symptoms', e.target.value)}
              placeholder="Mô tả triệu chứng cơ năng, thời gian khởi phát, mức độ đau, sốt..."
              className="w-full p-3 rounded-xl border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/30 resize-y"
            />
          )}
        </div>

        {/* Khám thực thể lâm sàng */}
        <div className="space-y-1.5">
          <label className="font-semibold text-foreground flex items-center justify-between">
            <span>Khám thực thể cơ quan (Lâm sàng)</span>
            <span className="text-[10px] text-muted-foreground">Bác sĩ khám</span>
          </label>
          {isReadOnly ? (
            <div className="p-3 rounded-xl bg-muted/30 border border-border/60 text-xs min-h-[80px] whitespace-pre-wrap text-foreground">
              {data.clinical_examination || 'Không có tổn thương thực thể bất thường'}
            </div>
          ) : (
            <textarea
              rows={3}
              value={data.clinical_examination}
              onChange={(e) => onChange('clinical_examination', e.target.value)}
              placeholder="Khám tim mạch, hô hấp (phổi ran ẩm/ngáy), bụng mềm, họng đỏ, hạch ngoại vi..."
              className="w-full p-3 rounded-xl border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/30 resize-y"
            />
          )}
        </div>
      </div>

      {/* Chẩn đoán xác định & Phân loại ICD-10 */}
      <div className="pt-2 border-t border-border/60 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Chẩn đoán xác định (Chiếm 2 cột) */}
          <div className="md:col-span-2 space-y-1.5">
            <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <FileCheck2 className="size-3.5 text-teal-600" />
              <span>Chẩn đoán xác định</span>
              <span className="text-rose-500 font-bold">*</span>
              <span className="text-[10px] font-normal text-muted-foreground ml-1">
                (Bắt buộc khi ký hoàn tất ca khám)
              </span>
            </label>
            {isReadOnly ? (
              <div className="p-2.5 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-900 dark:text-teal-100 font-bold text-sm">
                {data.diagnosis}
              </div>
            ) : (
              <input
                type="text"
                value={data.diagnosis}
                onChange={(e) => onChange('diagnosis', e.target.value)}
                placeholder="Nhập kết luận chẩn đoán (VD: Viêm phế quản cấp tính, Viêm họng cấp...)"
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500/30 shadow-xs"
              />
            )}
          </div>

          {/* Mã ICD-10 */}
          <div className="space-y-1.5 relative">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-foreground flex items-center gap-1">
                <Bookmark className="size-3.5 text-indigo-500" />
                <span>Mã bệnh ICD-10</span>
              </label>
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => setShowIcdSuggestions(!showIcdSuggestions)}
                  className="text-[10px] text-teal-600 hover:text-teal-700 dark:text-teal-400 font-medium flex items-center gap-0.5 cursor-pointer"
                >
                  <Sparkles className="size-2.5" />
                  <span>Mã phổ biến</span>
                  <ChevronDown className="size-2.5" />
                </button>
              )}
            </div>

            {isReadOnly ? (
              <div className="p-2.5 rounded-xl bg-muted/40 border border-border/60 text-xs font-mono font-medium text-foreground">
                {data.icd10_code ? `${data.icd10_code} - ${data.icd10_name || ''}` : 'Không chỉ định'}
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={data.icd10_code}
                  onChange={(e) => onChange('icd10_code', e.target.value)}
                  placeholder="Mã (VD: J20)"
                  className="w-24 px-2.5 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-mono font-semibold uppercase focus:outline-none focus:ring-2 focus:ring-teal-500/30"
                />
                <input
                  type="text"
                  value={data.icd10_name}
                  onChange={(e) => onChange('icd10_name', e.target.value)}
                  placeholder="Tên bệnh theo ICD-10"
                  className="flex-1 px-2.5 py-2 rounded-xl border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/30 truncate"
                />
              </div>
            )}

            {/* ICD Suggestions Dropdown */}
            {showIcdSuggestions && !isReadOnly && (
              <div className="absolute top-full left-0 right-0 mt-1 z-30 bg-card border border-border rounded-xl shadow-xl p-2 max-h-56 overflow-y-auto space-y-1 animate-in fade-in zoom-in-95">
                <p className="text-[10px] text-muted-foreground font-semibold px-2 py-1">
                  Chọn nhanh bệnh lý thường gặp:
                </p>
                {COMMON_ICD10_LIST.map((icd) => (
                  <button
                    key={icd.code}
                    type="button"
                    onClick={() => handleSelectICD(icd)}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-muted/80 text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span className="font-mono font-bold text-teal-600 dark:text-teal-400">
                        {icd.code}
                      </span>
                      <span className="text-foreground truncate">{icd.name}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground px-1.5 py-0.5 rounded bg-muted">
                      {icd.category}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
