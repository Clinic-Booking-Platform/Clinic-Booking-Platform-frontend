// ================= FILE: src/components/doctor/examination/PrintableExaminationSheet.tsx =================
import React from 'react'
import type { Appointment } from '@/types/appointment.types'
import type { MedicalRecordDetail, PrescriptionItemDto } from '@/types/medical-record.types'
import type { VitalSignsData } from './VitalSignsCard'
import type { ClinicalExamData } from './ClinicalExamCard'
import type { AdviceAndFollowUpData } from './AdviceAndFollowUpCard'
import type { AttachmentItem } from './AttachmentsUploadCard'
import {
  formatShortDate,
  formatGender,
} from '@/components/medical-record/medical-record.utils'
import { calculateBMI } from './examination.constants'

interface PrintableExaminationSheetProps {
  appointment: Appointment
  record?: MedicalRecordDetail | null
  vitalSigns: VitalSignsData
  clinicalExam: ClinicalExamData
  adviceFollowUp: AdviceAndFollowUpData
  attachments: AttachmentItem[]
  prescriptions: PrescriptionItemDto[]
  doctorName?: string
}

export const PrintableExaminationSheet: React.FC<PrintableExaminationSheetProps> = ({
  appointment,
  record,
  vitalSigns,
  clinicalExam,
  adviceFollowUp,
  attachments,
  prescriptions,
  doctorName = 'Bác sĩ điều trị',
}) => {
  const weightNum = vitalSigns.weight ? parseFloat(vitalSigns.weight) : null
  const heightNum = vitalSigns.height ? parseFloat(vitalSigns.height) : null
  const bmiInfo = calculateBMI(weightNum, heightNum)

  return (
    <div className="hidden print:block font-serif text-black p-8 max-w-[210mm] mx-auto bg-white min-h-screen text-[13px] leading-relaxed">
      {/* Clinic Header */}
      <div className="flex justify-between items-start border-b-2 border-black pb-4 mb-5">
        <div>
          <h2 className="text-base font-bold uppercase tracking-wider">
            PHÒNG KHÁM ĐA KHOA QUỐC TẾ MEDICARE
          </h2>
          <p className="text-xs text-gray-700">
            Địa chỉ: 123 Đường Nguyễn Trãi, Phường Bến Thành, Quận 1, TP. Hồ Chí Minh
          </p>
          <p className="text-xs text-gray-700">
            Hotline: 1900 6868 • Email: support@medicare.vn • Website: medicare.vn
          </p>
        </div>

        <div className="text-right text-xs">
          <p className="font-mono font-bold">
            Mã BA: {record?.record_code || `BA-${appointment.id}`}
          </p>
          <p className="font-mono">Mã ca: #{appointment.id}</p>
          <p>Ngày khám: {formatShortDate(appointment.date)}</p>
        </div>
      </div>

      {/* Sheet Title */}
      <div className="text-center my-6 space-y-1">
        <h1 className="text-xl font-bold uppercase tracking-wide">
          PHIẾU KHÁM BỆNH & ĐƠN THUỐC ĐIỆN TỬ
        </h1>
        <p className="text-xs italic text-gray-600">
          (Lưu hành nội bộ và cung cấp cho người bệnh theo quy định y tế)
        </p>
      </div>

      {/* I. HÀNH CHÍNH */}
      <div className="space-y-1.5 mb-4">
        <h3 className="font-bold uppercase text-xs border-b border-gray-400 pb-0.5">
          I. THÔNG TIN HÀNH CHÍNH
        </h3>
        <div className="grid grid-cols-2 gap-x-6 gap-y-1 pt-1 text-xs">
          <div>
            Họ và tên bệnh nhân: <span className="font-bold uppercase">{appointment.patient_name}</span>
          </div>
          <div>
            Giới tính: <span className="font-semibold">{formatGender(appointment.patient_gender)}</span>
          </div>
          <div>
            Ngày sinh: <span>{formatShortDate(appointment.patient_dob) || '---'}</span>
          </div>
          <div>
            Số điện thoại: <span className="font-mono">{appointment.patient_phone || '---'}</span>
          </div>
          <div className="col-span-2">
            Địa chỉ: <span>{appointment.patient_address || 'Theo hồ sơ điện tử'}</span>
          </div>
        </div>
      </div>

      {/* II. KHÁM LÂM SÀNG & SINH HIỆU */}
      <div className="space-y-2 mb-4">
        <h3 className="font-bold uppercase text-xs border-b border-gray-400 pb-0.5">
          II. KHÁM LÂM SÀNG & CHỈ SỐ SINH HIỆU
        </h3>
        <div className="grid grid-cols-4 gap-2 py-1 text-xs">
          <div>Huyết áp: <span className="font-bold">{vitalSigns.blood_pressure || '---'} mmHg</span></div>
          <div>Mạch: <span className="font-bold">{vitalSigns.pulse ? `${vitalSigns.pulse} bpm` : '---'}</span></div>
          <div>Thân nhiệt: <span className="font-bold">{vitalSigns.temperature ? `${vitalSigns.temperature} °C` : '---'}</span></div>
          <div>Cân nặng: <span className="font-bold">{vitalSigns.weight ? `${vitalSigns.weight} kg` : '---'}</span></div>
          <div>Chiều cao: <span className="font-bold">{vitalSigns.height ? `${vitalSigns.height} cm` : '---'}</span></div>
          <div className="col-span-3">
            BMI: <span className="font-bold">{bmiInfo?.bmi || '---'}</span>
            {bmiInfo && <span className="italic"> ({bmiInfo.label})</span>}
          </div>
        </div>

        <div className="text-xs space-y-1 pt-1">
          <div>
            <span className="font-semibold">Lý do khám / Triệu chứng: </span>
            <span>{clinicalExam.symptoms || appointment.symptoms || 'Không ghi nhận'}</span>
          </div>
          <div>
            <span className="font-semibold">Khám thực thể lâm sàng: </span>
            <span>{clinicalExam.clinical_examination || 'Bình thường'}</span>
          </div>
        </div>
      </div>

      {/* III. CẬN LÂM SÀNG (Nếu có) */}
      {attachments.length > 0 && (
        <div className="space-y-1 mb-4 text-xs">
          <h3 className="font-bold uppercase text-xs border-b border-gray-400 pb-0.5">
            III. KẾT QUẢ CẬN LÂM SÀNG & HÌNH ẢNH
          </h3>
          <ul className="list-disc list-inside space-y-0.5 pt-1">
            {attachments.map((att, idx) => (
              <li key={idx}>
                <span className="font-semibold">{att.file_name}</span>
                {att.description ? `: ${att.description}` : ''}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* IV. CHẨN ĐOÁN */}
      <div className="space-y-1 mb-5">
        <h3 className="font-bold uppercase text-xs border-b border-gray-400 pb-0.5">
          {attachments.length > 0 ? 'IV' : 'III'}. CHẨN ĐOÁN XÁC ĐỊNH
        </h3>
        <div className="pt-1 text-xs">
          Chẩn đoán: <span className="font-bold text-sm uppercase">{clinicalExam.diagnosis}</span>
          {clinicalExam.icd10_code && (
            <span className="ml-2 font-mono font-bold">
              (Mã ICD-10: {clinicalExam.icd10_code} - {clinicalExam.icd10_name})
            </span>
          )}
        </div>
      </div>

      {/* V. ĐƠN THUỐC */}
      <div className="space-y-2 mb-5">
        <h3 className="font-bold uppercase text-xs border-b border-gray-400 pb-0.5">
          {attachments.length > 0 ? 'V' : 'IV'}. ĐƠN THUỐC ĐIỀU TRỊ
        </h3>

        {prescriptions.length > 0 ? (
          <table className="w-full border-collapse border border-black text-xs my-2">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-black p-1.5 w-8 text-center">STT</th>
                <th className="border border-black p-1.5 text-left">Tên thuốc & Hàm lượng</th>
                <th className="border border-black p-1.5 text-left">Liều dùng</th>
                <th className="border border-black p-1.5 w-16 text-center">Số lượng</th>
                <th className="border border-black p-1.5 w-16 text-center">Đơn vị</th>
                <th className="border border-black p-1.5 text-left">Hướng dẫn cách dùng</th>
              </tr>
            </thead>
            <tbody>
              {prescriptions.map((med, idx) => (
                <tr key={idx}>
                  <td className="border border-black p-1.5 text-center">{idx + 1}</td>
                  <td className="border border-black p-1.5 font-bold">{med.medicine_name}</td>
                  <td className="border border-black p-1.5">{med.dosage}</td>
                  <td className="border border-black p-1.5 text-center font-bold">{med.quantity}</td>
                  <td className="border border-black p-1.5 text-center">{med.unit}</td>
                  <td className="border border-black p-1.5">{med.instructions || 'Theo chỉ định'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-xs italic py-1">Không kê đơn thuốc.</p>
        )}
      </div>

      {/* VI. LỜI DẶN & TÁI KHÁM */}
      <div className="space-y-1 mb-8 text-xs">
        <h3 className="font-bold uppercase text-xs border-b border-gray-400 pb-0.5">
          {attachments.length > 0 ? 'VI' : 'V'}. LỜI DẶN DÒ CỦA BÁC SĨ & HẸN TÁI KHÁM
        </h3>
        <div className="pt-1 space-y-1">
          {adviceFollowUp.doctor_advice && (
            <div>
              <span className="font-semibold">Lời dặn chế độ sinh hoạt: </span>
              <span>{adviceFollowUp.doctor_advice}</span>
            </div>
          )}
          {adviceFollowUp.recommendation && (
            <div>
              <span className="font-semibold">Khuyến nghị điều trị: </span>
              <span>{adviceFollowUp.recommendation}</span>
            </div>
          )}
          {adviceFollowUp.re_examination_date && (
            <div>
              <span className="font-semibold">Ngày hẹn tái khám: </span>
              <span className="font-bold">{formatShortDate(adviceFollowUp.re_examination_date)}</span>
            </div>
          )}
        </div>
      </div>

      {/* SIGNATURE SECTION */}
      <div className="grid grid-cols-2 pt-4 border-t border-gray-300 text-xs">
        <div className="text-center space-y-1">
          <p className="font-semibold">Người bệnh / Thân nhân</p>
          <p className="text-[11px] italic text-gray-500">(Ký và ghi rõ họ tên)</p>
        </div>

        <div className="text-center space-y-1">
          <p className="italic text-gray-600">
            Ngày {new Date().getDate()} tháng {new Date().getMonth() + 1} năm {new Date().getFullYear()}
          </p>
          <p className="font-bold uppercase">Bác sĩ khám bệnh</p>
          <div className="py-6">
            <span className="inline-block border-2 border-emerald-600 text-emerald-700 px-3 py-1 text-xs font-bold uppercase rounded-md tracking-wider">
              ✓ ĐÃ KÝ SỐ ĐIỆN TỬ
            </span>
          </div>
          <p className="font-bold text-sm">{doctorName}</p>
        </div>
      </div>
    </div>
  )
}
