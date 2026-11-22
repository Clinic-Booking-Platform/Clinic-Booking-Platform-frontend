// ================= FILE: src/components/doctor/articles/DoctorArticlePreviewModal.tsx =================
import React, { useState, useEffect } from 'react'
import {
  X,
  Calendar,
  Eye,
  BookOpen,
  Pencil,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { articleApi } from '@/services/article.api'
import { formatDate, formatViews } from '@/components/admin/articles/article.utils'
import type { Article } from '@/types/article.types'

interface DoctorArticlePreviewModalProps {
  isOpen: boolean
  onClose: () => void
  article: Article | null
  onEdit?: (article: Article) => void
}

export const DoctorArticlePreviewModal: React.FC<DoctorArticlePreviewModalProps> = ({
  isOpen,
  onClose,
  article,
  onEdit,
}) => {
  const [detail, setDetail] = useState<Article | null>(
    article?.article_detail?.html_content ? article : null
  )
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const currentArticleId = article?.id ?? null
  const [prevArticleId, setPrevArticleId] = useState<number | null>(currentArticleId)
  if (currentArticleId !== prevArticleId) {
    setPrevArticleId(currentArticleId)
    setDetail(article?.article_detail?.html_content ? article : null)
    setError(null)
  }

  useEffect(() => {
    if (!isOpen || !article) return
    if (article.article_detail?.html_content) return

    let isMounted = true

    articleApi
      .getDoctorArticleById(article.id)
      .then((res) => {
        if (isMounted) {
          setDetail(res)
          setIsLoading(false)
        }
      })
      .catch((err) => {
        if (isMounted) {
          console.error('Không thể tải chi tiết bài viết:', err)
          setError('Không thể tải nội dung chi tiết bài viết.')
          setIsLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [isOpen, article])

  if (!isOpen || !article) return null

  const displayData = detail || article
  const htmlContent = displayData.article_detail?.html_content

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden text-card-foreground">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            <BookOpen className="size-4 text-teal-600" />
            Xem trước Bài viết Y khoa
          </div>

          <div className="flex items-center gap-2">
            {onEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onClose()
                  onEdit(displayData)
                }}
                className="h-8 gap-1.5 text-xs cursor-pointer"
              >
                <Pencil className="size-3" />
                Chỉnh sửa
              </Button>
            )}
            <button
              onClick={onClose}
              className="size-8 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        {/* Article Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-muted-foreground">
              <Loader2 className="size-8 animate-spin text-teal-600" />
              <p className="text-xs">Đang tải nội dung bài viết...</p>
            </div>
          ) : error ? (
            <div className="py-12 text-center text-rose-500 space-y-2">
              <AlertCircle className="size-6 mx-auto" />
              <p className="text-xs font-medium">{error}</p>
            </div>
          ) : (
            <>
              {/* Thumbnail banner if exists */}
              {displayData.thumbnail_url && (
                <div className="w-full h-56 sm:h-72 rounded-xl overflow-hidden bg-muted relative border border-border">
                  <img
                    src={displayData.thumbnail_url}
                    alt={displayData.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      ;(e.target as HTMLElement).style.display = 'none'
                    }}
                  />
                </div>
              )}

              {/* Title & Metadata */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  {displayData.specialty?.name && (
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-500/20">
                      {displayData.specialty.name}
                    </span>
                  )}
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Calendar className="size-3.5" />
                    {formatDate(displayData.created_at)}
                  </span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Eye className="size-3.5" />
                    {formatViews(displayData.views)} lượt xem
                  </span>
                </div>

                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground leading-snug">
                  {displayData.title}
                </h1>

                {displayData.short_description && (
                  <p className="text-xs text-muted-foreground italic leading-relaxed border-l-2 border-teal-500/50 pl-3">
                    {displayData.short_description}
                  </p>
                )}
              </div>

              {/* HTML Content Body */}
              <div className="border-t border-border/60 pt-5">
                {htmlContent ? (
                  <div
                    className="prose prose-sm dark:prose-invert max-w-none text-xs leading-relaxed text-foreground [&_h2]:text-base [&_h2]:font-bold [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:mt-3 [&_h3]:mb-1 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-3 [&_blockquote]:border-l-4 [&_blockquote]:border-teal-500/40 [&_blockquote]:pl-3 [&_blockquote]:italic [&_img]:rounded-lg [&_img]:my-3 [&_img]:max-w-full"
                    dangerouslySetInnerHTML={{ __html: htmlContent }}
                  />
                ) : (
                  <p className="text-xs text-muted-foreground italic">
                    Chưa có nội dung chi tiết.
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-border bg-muted/20 flex justify-end">
          <Button variant="ghost" size="sm" onClick={onClose} className="cursor-pointer text-xs">
            Đóng
          </Button>
        </div>
      </div>
    </div>
  )
}
