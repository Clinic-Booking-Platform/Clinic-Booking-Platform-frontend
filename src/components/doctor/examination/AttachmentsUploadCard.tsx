// ================= FILE: src/components/doctor/examination/AttachmentsUploadCard.tsx =================
import React, { useState, useRef } from 'react'
import {
  FileImage,
  UploadCloud,
  X,
  Eye,
  FileText,
  Loader2,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'react-toastify'
import { uploadService } from '@/services/upload.api'
import { extractErrorMessage } from '@/components/medical-record/medical-record.utils'

export interface AttachmentItem {
  id?: number
  file_url: string
  file_name: string
  description?: string | null
}

interface AttachmentsUploadCardProps {
  attachments: AttachmentItem[]
  isReadOnly: boolean
  onAddAttachments: (items: AttachmentItem[]) => void
  onRemoveAttachment: (index: number) => void
  onUpdateDescription: (index: number, description: string) => void
}

export const AttachmentsUploadCard: React.FC<AttachmentsUploadCardProps> = ({
  attachments,
  isReadOnly,
  onAddAttachments,
  onRemoveAttachment,
  onUpdateDescription,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setIsUploading(true)
    const fileList = Array.from(files)

    try {
      if (fileList.length === 1) {
        const file = fileList[0]
        const url = await uploadService.uploadSingle(file)
        onAddAttachments([
          {
            file_url: url,
            file_name: file.name,
            description: 'Kết quả cận lâm sàng',
          },
        ])
        toast.success(`Đã tải lên tệp "${file.name}"!`)
      } else {
        const urls = await uploadService.uploadMultiple(fileList)
        const newItems: AttachmentItem[] = urls.map((url, idx) => ({
          file_url: url,
          file_name: fileList[idx].name,
          description: 'Kết quả cận lâm sàng',
        }))
        onAddAttachments(newItems)
        toast.success(`Đã tải lên ${fileList.length} tệp cận lâm sàng!`)
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Tải tệp cận lâm sàng thất bại!'))
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return (
    <div className="bg-card border border-border rounded-2xl p-5 shadow-xs space-y-4">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <FileImage className="size-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-foreground">
              Kết quả Cận lâm sàng & Hình ảnh (X-quang, Xét nghiệm, Siêu âm)
            </h3>
            <p className="text-[11px] text-muted-foreground">
              Đính kèm hình ảnh chụp chiếu, phiếu kết quả xét nghiệm để lưu trữ vào hồ sơ bệnh án
            </p>
          </div>
        </div>

        {/* Upload Button */}
        {!isReadOnly && (
          <div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              multiple
              accept="image/*,application/pdf"
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="h-8 px-3 text-xs gap-1.5 cursor-pointer font-medium hover:bg-muted"
            >
              {isUploading ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Đang tải lên...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="size-3.5 text-teal-600" />
                  <span>Tải ảnh / Phiếu KQ</span>
                </>
              )}
            </Button>
          </div>
        )}
      </div>

      {/* Attachments List */}
      {attachments.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {attachments.map((att, idx) => {
            const isImage =
              att.file_url.match(/\.(jpeg|jpg|gif|png|webp)($|\?)/i) ||
              att.file_name.match(/\.(jpeg|jpg|gif|png|webp)$/i)

            return (
              <div
                key={att.id || idx}
                className="group relative rounded-xl border border-border bg-muted/20 hover:bg-muted/40 transition-colors p-3 flex flex-col justify-between gap-2.5 text-xs"
              >
                {/* Header row: thumbnail/icon & file name */}
                <div className="flex items-start gap-2.5">
                  {/* Thumbnail / Icon */}
                  <div
                    onClick={() => isImage && setPreviewUrl(att.file_url)}
                    className="size-12 rounded-lg bg-muted flex items-center justify-center shrink-0 overflow-hidden border border-border/80 cursor-pointer group-hover:opacity-90"
                  >
                    {isImage ? (
                      <img
                        src={att.file_url}
                        alt={att.file_name}
                        className="size-full object-cover"
                      />
                    ) : (
                      <FileText className="size-5 text-muted-foreground" />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p
                      className="font-medium text-foreground truncate text-xs"
                      title={att.file_name}
                    >
                      {att.file_name}
                    </p>

                    {/* Description input/display */}
                    {isReadOnly ? (
                      <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                        {att.description || 'Không có mô tả'}
                      </p>
                    ) : (
                      <input
                        type="text"
                        value={att.description || ''}
                        onChange={(e) => onUpdateDescription(idx, e.target.value)}
                        placeholder="Mô tả (VD: X-quang phổi)"
                        className="mt-1 w-full px-2 py-0.5 text-[11px] rounded border border-border/60 bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-teal-500/40"
                      />
                    )}
                  </div>
                </div>

                {/* Actions: View / Delete */}
                <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-border/40">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setPreviewUrl(att.file_url)}
                    className="h-6 px-2 text-[10px] text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <Eye className="size-3 mr-1" />
                    <span>Xem</span>
                  </Button>

                  {!isReadOnly && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onRemoveAttachment(idx)}
                      className="h-6 px-2 text-[10px] text-rose-600 hover:text-rose-700 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 className="size-3 mr-1" />
                      <span>Xóa</span>
                    </Button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="p-6 rounded-xl border border-dashed border-border text-center text-muted-foreground text-xs space-y-1">
          <UploadCloud className="size-6 mx-auto text-muted-foreground/60 mb-1.5" />
          <p className="font-medium">Chưa có tệp cận lâm sàng nào</p>
          {!isReadOnly && (
            <p className="text-[11px] text-muted-foreground/80">
              Nhấn nút &quot;Tải ảnh / Phiếu KQ&quot; ở trên để thêm phim chụp, kết quả xét nghiệm
            </p>
          )}
        </div>
      )}

      {/* Lightbox Image Preview Modal */}
      {previewUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in"
          onClick={() => setPreviewUrl(null)}
        >
          <div
            className="relative max-w-4xl max-h-[88vh] bg-card border border-border rounded-2xl shadow-2xl overflow-hidden p-2 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end p-2 border-b border-border">
              <button
                type="button"
                onClick={() => setPreviewUrl(null)}
                className="size-8 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground flex items-center justify-center cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-2 flex items-center justify-center">
              <img
                src={previewUrl}
                alt="Kết quả cận lâm sàng phóng to"
                className="max-h-[75vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
