// ================= FILE: src/components/doctor/examination/AdviceAndFollowUpCard.tsx =================
import React from 'react'
import {
  MessageSquare,
  Calendar,
} from 'lucide-react'
import {
  formatShortDate,
  getVietnamDaysOffsetString,
} from '@/components/medical-record/medical-record.utils'

export interface AdviceAndFollowUpData {
  doctor_advice: string
  recommendation: string
  re_examination_date: string
}

interface AdviceAndFollowUpCardProps {
  data: AdviceAndFollowUpData
  isReadOnly: boolean
  onChange: (field: keyof AdviceAndFollowUpData, value: string) => void
}

export const AdviceAndFollowUpCard: React.FC<AdviceAndFollowUpCardProps> = ({
  data,
  isReadOnly,
  onChange,
}) => {
  const quickAdviceTemplates = [
    'Uống nhiều nước (1.5 - 2 lít/ngày), ăn thức ăn mềm, dễ tiêu hóa.',
    'Nghỉ ngơi hợp lý, tránh thức khuya, hạn chế đồ cay nóng và rượu bia.',
    'Giữ ấm cổ họng và ngực, súc miệng nước muối sinh lý ấm ngày 2-3 lần.',
    'Tái khám ngay nếu có dấu hiệu sốt cao liên tục không hạ hoặc khó thở.',
  ]

  const handleSetOffsetDays = (days: number) => {
    const targetDate = getVietnamDaysOffsetString(days)
    onChange('re_examination_date', targetDate)
  }

  return (
    <div className="bg-card border border-border rounded-2xl p-5 shadow-xs space-y-4">
      {/* Title */}
      <div className="flex items-center gap-2">
        <div className="size-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
          <MessageSquare className="size-4" />
        </div>
        <div>
          <h3 className="font-bold text-sm text-foreground">
            Lời dặn của Bác sĩ & Kế hoạch Hẹn tái khám
          </h3>
          <p className="text-[11px] text-muted-foreground">
            Hướng dẫn chế độ ăn uống, sinh hoạt và lịch hẹn tái khám cho người bệnh
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        {/* Lời dặn chế độ sinh hoạt (2 cols) */}
        <div className="md:col-span-2 space-y-2">
          <div className="flex items-center justify-between">
            <label className="font-semibold text-foreground">
              Lời dặn dò chế độ ăn uống & chăm sóc
            </label>
            {!isReadOnly && (
              <span className="text-[10px] text-muted-foreground">
                Gợi ý lời dặn nhanh bên dưới
              </span>
            )}
          </div>

          {isReadOnly ? (
            <div className="p-3 rounded-xl bg-muted/30 border border-border/60 text-xs min-h-[90px] whitespace-pre-wrap text-foreground">
              {data.doctor_advice || 'Không có dặn dò đặc biệt'}
            </div>
          ) : (
            <textarea
              rows={3}
              value={data.doctor_advice}
              onChange={(e) => onChange('doctor_advice', e.target.value)}
              placeholder="Nhập lời dặn dò chế độ nghỉ ngơi, uống nước, kiêng khem..."
              className="w-full p-3 rounded-xl border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/30 resize-y"
            />
          )}

          {/* Quick template suggestions */}
          {!isReadOnly && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {quickAdviceTemplates.map((template, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    const current = data.doctor_advice.trim()
                    const updated = current ? `${current}\n- ${template}` : `- ${template}`
                    onChange('doctor_advice', updated)
                  }}
                  className="text-[10px] px-2 py-1 rounded-lg border border-border/70 bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer text-left"
                >
                  + {template.slice(0, 35)}...
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Khuyến nghị & Ngày hẹn tái khám (1 col) */}
        <div className="space-y-3.5">
          {/* Hẹn ngày tái khám */}
          <div className="space-y-1.5">
            <label className="font-semibold text-foreground flex items-center gap-1.5">
              <Calendar className="size-3.5 text-teal-600" />
              <span>Hẹn ngày tái khám</span>
            </label>

            {isReadOnly ? (
              <div className="p-2.5 rounded-xl bg-muted/40 border border-border/60 text-xs font-semibold text-foreground">
                {data.re_examination_date
                  ? formatShortDate(data.re_examination_date)
                  : 'Không hẹn tái khám'}
              </div>
            ) : (
              <div className="space-y-2">
                <input
                  type="date"
                  value={data.re_examination_date}
                  onChange={(e) => onChange('re_examination_date', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/30"
                />

                {/* Quick date offsets */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-muted-foreground">Sau:</span>
                  <button
                    type="button"
                    onClick={() => handleSetOffsetDays(3)}
                    className="px-2 py-0.5 rounded text-[10px] font-medium border border-border/70 bg-muted/40 hover:bg-muted cursor-pointer"
                  >
                    3 ngày
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetOffsetDays(7)}
                    className="px-2 py-0.5 rounded text-[10px] font-medium border border-border/70 bg-muted/40 hover:bg-muted cursor-pointer"
                  >
                    1 tuần
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetOffsetDays(14)}
                    className="px-2 py-0.5 rounded text-[10px] font-medium border border-border/70 bg-muted/40 hover:bg-muted cursor-pointer"
                  >
                    2 tuần
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetOffsetDays(30)}
                    className="px-2 py-0.5 rounded text-[10px] font-medium border border-border/70 bg-muted/40 hover:bg-muted cursor-pointer"
                  >
                    1 tháng
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Khuyến nghị chuyên môn */}
          <div className="space-y-1.5">
            <label className="font-semibold text-foreground">
              Khuyến nghị điều trị thêm
            </label>
            {isReadOnly ? (
              <div className="p-2 rounded-xl bg-muted/30 border border-border/60 text-[11px] text-muted-foreground">
                {data.recommendation || 'Theo dõi định kỳ'}
              </div>
            ) : (
              <input
                type="text"
                value={data.recommendation}
                onChange={(e) => onChange('recommendation', e.target.value)}
                placeholder="VD: Cần tái khám chuyên khoa tim mạch..."
                className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/30"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
