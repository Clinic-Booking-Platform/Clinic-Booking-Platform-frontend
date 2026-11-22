// ================= FILE: src/components/doctor/examination/VitalSignsCard.tsx =================
import React from 'react'
import {
  Activity,
  HeartPulse,
  Thermometer,
  Scale,
  Ruler,
} from 'lucide-react'
import { cn } from 'cn'
import { calculateBMI } from './examination.constants'

export interface VitalSignsData {
  blood_pressure: string
  pulse: string
  temperature: string
  weight: string
  height: string
}

interface VitalSignsCardProps {
  data: VitalSignsData
  isReadOnly: boolean
  onChange: (field: keyof VitalSignsData, value: string) => void
}

export const VitalSignsCard: React.FC<VitalSignsCardProps> = ({
  data,
  isReadOnly,
  onChange,
}) => {
  const weightNum = data.weight ? parseFloat(data.weight) : null
  const heightNum = data.height ? parseFloat(data.height) : null
  const bmiInfo = calculateBMI(weightNum, heightNum)

  return (
    <div className="bg-card border border-border rounded-2xl p-5 shadow-xs space-y-4">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Activity className="size-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-foreground">
              Chỉ số Sinh hiệu (Vital Signs)
            </h3>
            <p className="text-[11px] text-muted-foreground">
              Theo dõi huyết áp, nhịp tim, thân nhiệt và thể trạng bệnh nhân
            </p>
          </div>
        </div>

        {/* BMI Tag */}
        {bmiInfo && (
          <div
            className={cn(
              'px-3 py-1 rounded-xl border text-xs font-semibold flex items-center gap-2',
              bmiInfo.bgClass
            )}
          >
            <span>BMI: {bmiInfo.bmi}</span>
            <span className="text-[10px] font-normal opacity-90">({bmiInfo.label})</span>
          </div>
        )}
      </div>

      {/* Grid of Inputs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
        {/* Huyết áp */}
        <div className="space-y-1.5 p-3 rounded-xl bg-muted/30 border border-border/60">
          <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
            <HeartPulse className="size-3.5 text-rose-500" />
            <span>Huyết áp (mmHg)</span>
          </label>
          {isReadOnly ? (
            <p className="font-mono font-bold text-foreground text-sm pt-0.5">
              {data.blood_pressure || '—'}
            </p>
          ) : (
            <input
              type="text"
              value={data.blood_pressure}
              onChange={(e) => onChange('blood_pressure', e.target.value)}
              placeholder="VD: 120/80"
              className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs font-mono font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            />
          )}
        </div>

        {/* Mạch */}
        <div className="space-y-1.5 p-3 rounded-xl bg-muted/30 border border-border/60">
          <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
            <HeartPulse className="size-3.5 text-red-500" />
            <span>Mạch (lần/phút)</span>
          </label>
          {isReadOnly ? (
            <p className="font-mono font-bold text-foreground text-sm pt-0.5">
              {data.pulse ? `${data.pulse} bpm` : '—'}
            </p>
          ) : (
            <input
              type="number"
              value={data.pulse}
              onChange={(e) => onChange('pulse', e.target.value)}
              placeholder="VD: 75"
              className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs font-mono font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            />
          )}
        </div>

        {/* Thân nhiệt */}
        <div className="space-y-1.5 p-3 rounded-xl bg-muted/30 border border-border/60">
          <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
            <Thermometer className="size-3.5 text-amber-500" />
            <span>Thân nhiệt (°C)</span>
          </label>
          {isReadOnly ? (
            <p className="font-mono font-bold text-foreground text-sm pt-0.5">
              {data.temperature ? `${data.temperature} °C` : '—'}
            </p>
          ) : (
            <input
              type="number"
              step="0.1"
              value={data.temperature}
              onChange={(e) => onChange('temperature', e.target.value)}
              placeholder="VD: 36.8"
              className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs font-mono font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            />
          )}
        </div>

        {/* Cân nặng */}
        <div className="space-y-1.5 p-3 rounded-xl bg-muted/30 border border-border/60">
          <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
            <Scale className="size-3.5 text-blue-500" />
            <span>Cân nặng (kg)</span>
          </label>
          {isReadOnly ? (
            <p className="font-mono font-bold text-foreground text-sm pt-0.5">
              {data.weight ? `${data.weight} kg` : '—'}
            </p>
          ) : (
            <input
              type="number"
              step="0.1"
              value={data.weight}
              onChange={(e) => onChange('weight', e.target.value)}
              placeholder="VD: 65.5"
              className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs font-mono font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            />
          )}
        </div>

        {/* Chiều cao */}
        <div className="space-y-1.5 p-3 rounded-xl bg-muted/30 border border-border/60">
          <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
            <Ruler className="size-3.5 text-indigo-500" />
            <span>Chiều cao (cm)</span>
          </label>
          {isReadOnly ? (
            <p className="font-mono font-bold text-foreground text-sm pt-0.5">
              {data.height ? `${data.height} cm` : '—'}
            </p>
          ) : (
            <input
              type="number"
              step="0.1"
              value={data.height}
              onChange={(e) => onChange('height', e.target.value)}
              placeholder="VD: 170"
              className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs font-mono font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            />
          )}
        </div>
      </div>
    </div>
  )
}
