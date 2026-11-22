// ================= FILE: src/components/doctor/articles/DoctorArticleModal.tsx =================
import React, { useState, useEffect } from 'react'
import {
  X,
  Newspaper,
  Save,
  Loader2,
  AlertCircle,
  Image as ImageIcon,
  BookOpen,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'react-toastify'
import { articleApi } from '@/services/article.api'
import { specialtyService } from '@/services/specialty.api'
import type { Article, CreateArticleDto, UpdateArticleDto } from '@/types/article.types'
import type { Specialty } from '@/types/specialty.types'
import { ArticleRichTextEditor } from '@/components/admin/articles/ArticleRichTextEditor'
import { extractErrorMessage } from '@/components/admin/articles/article.utils'

interface DoctorArticleModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  editArticle?: Article | null
}

export const DoctorArticleModal: React.FC<DoctorArticleModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  editArticle,
}) => {
  const isEdit = Boolean(editArticle)

  // Form states
  const [title, setTitle] = useState('')
  const [specialtyId, setSpecialtyId] = useState<number | ''>('')
  const [thumbnailUrl, setThumbnailUrl] = useState('')
  const [shortDescription, setShortDescription] = useState('')
  const [htmlContent, setHtmlContent] = useState('')

  // Specialties list (from public endpoint)
  const [specialties, setSpecialties] = useState<Specialty[]>([])
  const [isLoadingSpecialties, setIsLoadingSpecialties] = useState(true)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)

  // Adjust form state during render when editArticle changes
  const currentArticleId = editArticle?.id ?? null
  const [prevArticleId, setPrevArticleId] = useState<number | null>(currentArticleId)
  if (currentArticleId !== prevArticleId) {
    setPrevArticleId(currentArticleId)
    if (editArticle) {
      setTitle(editArticle.title || '')
      setSpecialtyId(editArticle.specialty_id || '')
      setThumbnailUrl(editArticle.thumbnail_url || '')
      setShortDescription(editArticle.short_description || '')
      setHtmlContent(editArticle.article_detail?.html_content || '')
    } else {
      setTitle('')
      setSpecialtyId('')
      setThumbnailUrl('')
      setShortDescription('')
      setHtmlContent('')
    }
    setValidationError(null)
  }

  // Load public specialties for dropdown
  useEffect(() => {
    if (!isOpen) return
    specialtyService
      .getPublicSpecialties()
      .then((data) => {
        setSpecialties(data || [])
      })
      .catch((err) => {
        console.error('Không thể tải chuyên khoa:', err)
      })
      .finally(() => {
        setIsLoadingSpecialties(false)
      })
  }, [isOpen])

  // Load full article detail if editing an article without html_content
  useEffect(() => {
    if (!isOpen || !editArticle?.id) return
    if (editArticle.article_detail?.html_content) return

    let isMounted = true
    articleApi
      .getDoctorArticleById(editArticle.id)
      .then((fullArt) => {
        if (isMounted && fullArt.article_detail?.html_content) {
          setHtmlContent(fullArt.article_detail.html_content)
        }
      })
      .catch((err) => {
        console.error('Không thể tải nội dung chi tiết bài viết:', err)
      })

    return () => {
      isMounted = false
    }
  }, [isOpen, editArticle])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!title.trim()) {
      setValidationError('Vui lòng nhập tiêu đề bài viết.')
      return
    }

    if (!htmlContent.trim() || htmlContent === '<p><br></p>') {
      setValidationError('Vui lòng nhập nội dung chi tiết bài viết.')
      return
    }

    setIsSubmitting(true)
    setValidationError(null)

    try {
      if (isEdit && editArticle) {
        const payload: UpdateArticleDto = {
          title: title.trim(),
          specialty_id: specialtyId ? Number(specialtyId) : undefined,
          thumbnail_url: thumbnailUrl.trim() || undefined,
          short_description: shortDescription.trim() || undefined,
          html_content: htmlContent,
        }
        await articleApi.updateDoctorArticle(editArticle.id, payload)
        toast.success('Cập nhật bài viết thành công!')
      } else {
        const payload: CreateArticleDto = {
          title: title.trim(),
          specialty_id: specialtyId ? Number(specialtyId) : undefined,
          thumbnail_url: thumbnailUrl.trim() || undefined,
          short_description: shortDescription.trim() || undefined,
          html_content: htmlContent,
        }
        await articleApi.createDoctorArticle(payload)
        toast.success('Tạo bài viết y khoa mới thành công!')
      }
      onSuccess()
      onClose()
    } catch (err) {
      const msg = extractErrorMessage(err, 'Lưu bài viết thất bại!')
      setValidationError(msg)
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-4xl max-h-[94vh] flex flex-col overflow-hidden text-card-foreground">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Newspaper className="size-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-foreground">
                {isEdit ? 'Chỉnh sửa Bài viết Y khoa' : 'Soạn thảo Bài viết Mới'}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Chia sẻ kiến thức chuyên môn, cẩm nang chăm sóc sức khỏe và hướng dẫn phòng bệnh
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="size-8 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
          {validationError && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Tiêu đề bài viết <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Hướng dẫn chăm sóc và điều trị bệnh đái tháo đường type 2 tại nhà"
              required
              className="w-full h-10 px-3.5 rounded-lg border border-border bg-background text-foreground text-xs font-medium focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
            />
          </div>

          {/* Specialty & Thumbnail URL */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <BookOpen className="size-3.5 text-teal-600" />
                Chuyên khoa y tế
              </label>
              <select
                value={specialtyId}
                onChange={(e) => setSpecialtyId(e.target.value ? Number(e.target.value) : '')}
                disabled={isLoadingSpecialties}
                className="w-full h-9 px-3 rounded-lg border border-border bg-background text-foreground text-xs focus:ring-2 focus:ring-teal-500 cursor-pointer focus:outline-hidden"
              >
                <option value="">-- Mặc định theo chuyên khoa của bác sĩ --</option>
                {specialties.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <ImageIcon className="size-3.5 text-teal-600" />
                Đường dẫn ảnh bìa (Thumbnail URL)
              </label>
              <input
                type="url"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                placeholder="https://example.com/thumbnail.jpg"
                className="w-full h-9 px-3 rounded-lg border border-border bg-background text-foreground text-xs focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Short Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Mô tả ngắn gọn (Tóm tắt hiển thị trên danh sách bài viết)
            </label>
            <textarea
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              rows={2}
              placeholder="Tóm tắt nội dung chính trong 1-2 câu để người đọc dễ nắm bắt..."
              className="w-full p-2.5 rounded-lg border border-border bg-background text-foreground text-xs leading-relaxed focus:ring-2 focus:ring-teal-500 resize-none focus:outline-hidden"
            />
          </div>

          {/* Rich Text Editor */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Nội dung bài viết chi tiết <span className="text-rose-500">*</span>
            </label>
            <ArticleRichTextEditor
              value={htmlContent}
              onChange={setHtmlContent}
              placeholder="Soạn thảo nội dung bài viết y khoa, kiến thức phòng bệnh và lời khuyên dinh dưỡng..."
            />
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border bg-muted/20 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting} className="cursor-pointer">
            Hủy bỏ
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="bg-teal-600 hover:bg-teal-700 text-white gap-1.5 cursor-pointer shadow-xs"
          >
            {isSubmitting ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Save className="size-3.5" />
            )}
            {isEdit ? 'Lưu thay đổi bài viết' : 'Đăng bài viết'}
          </Button>
        </div>
      </div>
    </div>
  )
}
