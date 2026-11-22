// ================= FILE: src/pages/doctor/articles/DoctorArticlePage.tsx =================
import React, { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Newspaper,
  Plus,
  Search,
  Filter,
  RefreshCw,
  Eye,
  Pencil,
  EyeOff,
  CheckCircle2,
  Calendar,
  Loader2,
  AlertCircle,
  BookOpen,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Pagination } from '@/components/ui/pagination'
import { toast } from 'react-toastify'
import { cn } from 'cn'

import { articleApi } from '@/services/article.api'
import type {
  Article,
  PaginationMeta,
  ArticleStatusFilter,
} from '@/types/article.types'
import {
  formatDate,
  formatViews,
  extractErrorMessage,
} from '@/components/admin/articles/article.utils'

import { DoctorArticleModal } from '@/components/doctor/articles/DoctorArticleModal'
import { DoctorArticlePreviewModal } from '@/components/doctor/articles/DoctorArticlePreviewModal'

export const DoctorArticlePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams()

  const rawPage = searchParams.get('page')
  const parsedPage = rawPage ? parseInt(rawPage, 10) : 1
  const page = isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage

  const rawStatus = searchParams.get('status')
  const status: ArticleStatusFilter =
    rawStatus === 'active' || rawStatus === 'deleted' ? rawStatus : 'all'

  const search = searchParams.get('search') || ''

  // Data state
  const [articles, setArticles] = useState<Article[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Local filter
  const [searchInput, setSearchInput] = useState(search)

  // Modals state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [editingArticle, setEditingArticle] = useState<Article | null>(null)

  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false)
  const [previewArticle, setPreviewArticle] = useState<Article | null>(null)

  // Load doctor's articles
  const loadData = useCallback(() => {
    setIsLoading(true)
    setError(null)

    articleApi
      .getDoctorArticles({
        page,
        pageSize: 10,
        search: search || undefined,
        status,
      })
      .then((data) => {
        setArticles(data.articles || [])
        setPagination(data.pagination || null)
      })
      .catch((err) => {
        const msg = extractErrorMessage(err, 'Không thể tải danh sách bài viết y khoa.')
        setError(msg)
        toast.error(msg)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [page, search, status])

  useEffect(() => {
    let ignore = false

    articleApi
      .getDoctorArticles({
        page,
        pageSize: 10,
        search: search || undefined,
        status,
      })
      .then((data) => {
        if (!ignore) {
          setArticles(data.articles || [])
          setPagination(data.pagination || null)
          setError(null)
          setIsLoading(false)
        }
      })
      .catch((err) => {
        if (!ignore) {
          const msg = extractErrorMessage(err, 'Không thể tải danh sách bài viết y khoa.')
          setError(msg)
          toast.error(msg)
          setIsLoading(false)
        }
      })

    return () => {
      ignore = true
    }
  }, [page, search, status])

  // Stats calculation
  const totalArticles = pagination?.total || articles.length
  const totalViews = articles.reduce((sum, a) => sum + (a.views || 0), 0)

  // Search handler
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

  // Status handler
  const handleStatusChange = (newStatus: ArticleStatusFilter) => {
    const params = new URLSearchParams(searchParams)
    if (newStatus === 'all') {
      params.delete('status')
    } else {
      params.set('status', newStatus)
    }
    params.set('page', '1')
    setSearchParams(params)
  }

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="size-10 rounded-xl bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center shadow-xs">
            <Newspaper className="size-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Bài viết Y khoa của tôi
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Chia sẻ kiến thức chuyên môn, cẩm nang sức khỏe và hướng dẫn phòng bệnh cho cộng đồng
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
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

          <Button
            size="sm"
            onClick={() => {
              setEditingArticle(null)
              setIsFormModalOpen(true)
            }}
            className="h-9 gap-1.5 text-xs bg-teal-600 hover:bg-teal-700 text-white cursor-pointer shadow-xs"
          >
            <Plus className="size-3.5" />
            Viết bài mới
          </Button>
        </div>
      </div>

      {/* 2. Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-card border border-border/70 flex items-center gap-3.5 shadow-xs">
          <div className="size-10 rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
            <Newspaper className="size-5" />
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Tổng số bài viết</div>
            <div className="text-xl font-bold text-foreground mt-0.5">{totalArticles}</div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-card border border-border/70 flex items-center gap-3.5 shadow-xs">
          <div className="size-10 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="size-5" />
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Đang xuất bản</div>
            <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {articles.filter((a) => !a.deleted_at).length}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-card border border-border/70 flex items-center gap-3.5 shadow-xs">
          <div className="size-10 rounded-lg bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
            <Eye className="size-5" />
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Lượt xem tổng cộng</div>
            <div className="text-xl font-bold text-cyan-600 dark:text-cyan-400 mt-0.5">
              {formatViews(totalViews)}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Filter Bar & Status Tabs */}
      <div className="bg-card border border-border/70 rounded-xl p-4 space-y-4 shadow-xs">
        {/* Status Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-border/60 pb-3">
          <button
            type="button"
            onClick={() => handleStatusChange('all')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer',
              status === 'all'
                ? 'bg-teal-600 text-white font-semibold shadow-xs'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            Tất cả bài viết
          </button>
          <button
            type="button"
            onClick={() => handleStatusChange('active')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5',
              status === 'active'
                ? 'bg-emerald-600 text-white font-semibold shadow-xs'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <CheckCircle2 className="size-3" />
            Đang hiển thị
          </button>
          <button
            type="button"
            onClick={() => handleStatusChange('deleted')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5',
              status === 'deleted'
                ? 'bg-rose-600 text-white font-semibold shadow-xs'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <EyeOff className="size-3" />
            Đã ẩn / Tạm ngưng
          </button>
        </div>

        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm kiếm bài viết theo tiêu đề hoặc nội dung..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-border bg-background text-foreground text-xs focus:ring-1 focus:ring-teal-500"
            />
          </div>
          <Button type="submit" size="sm" className="h-9 px-4 bg-teal-600 hover:bg-teal-700 text-white text-xs cursor-pointer">
            <Filter className="size-3.5 mr-1" /> Tìm kiếm
          </Button>
        </form>
      </div>

      {/* 4. Table */}
      <div className="bg-card border border-border/70 rounded-xl overflow-hidden shadow-xs">
        {isLoading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-muted-foreground">
            <Loader2 className="size-8 animate-spin text-teal-600" />
            <p className="text-xs">Đang tải danh sách bài viết...</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center text-rose-500 space-y-2">
            <AlertCircle className="size-8 mx-auto" />
            <p className="font-medium text-sm">{error}</p>
            <Button variant="outline" size="sm" onClick={loadData} className="mt-2 text-xs">
              Thử lại
            </Button>
          </div>
        ) : articles.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <div className="size-12 rounded-full bg-muted/60 text-muted-foreground mx-auto flex items-center justify-center">
              <Newspaper className="size-6" />
            </div>
            <p className="font-medium text-sm text-foreground">Chưa có bài viết nào</p>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              Bác sĩ có thể bấm nút &quot;Viết bài mới&quot; để bắt đầu chia sẻ kiến thức y khoa tới bệnh nhân.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border">
                <tr>
                  <th className="py-3 px-4 w-12 text-center">STT</th>
                  <th className="py-3 px-4 w-20">Ảnh bìa</th>
                  <th className="py-3 px-4 min-w-[280px]">Tiêu đề bài viết</th>
                  <th className="py-3 px-4">Chuyên khoa</th>
                  <th className="py-3 px-4 text-center">Lượt xem</th>
                  <th className="py-3 px-4">Ngày đăng</th>
                  <th className="py-3 px-4 text-center">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {articles.map((item, index) => {
                  const isDeleted = Boolean(item.deleted_at)

                  return (
                    <tr key={item.id} className="hover:bg-muted/20 transition-colors">
                      <td className="py-3 px-4 text-center text-muted-foreground font-medium">
                        {(page - 1) * 10 + index + 1}
                      </td>

                      <td className="py-3 px-4">
                        <div className="size-12 rounded-lg overflow-hidden bg-muted border border-border shrink-0">
                          {item.thumbnail_url ? (
                            <img
                              src={item.thumbnail_url}
                              alt={item.title}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                ;(e.target as HTMLElement).style.display = 'none'
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                              <BookOpen className="size-4" />
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-semibold text-foreground line-clamp-1 max-w-[320px]">
                          {item.title}
                        </div>
                        {item.short_description && (
                          <div className="text-[11px] text-muted-foreground line-clamp-1 max-w-[320px] mt-0.5">
                            {item.short_description}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        {item.specialty?.name ? (
                          <span className="inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-700 dark:text-teal-300 border border-teal-500/20">
                            {item.specialty.name}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">Chung</span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span className="font-medium text-foreground flex items-center justify-center gap-1">
                          <Eye className="size-3 text-muted-foreground" />
                          {formatViews(item.views)}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="size-3" />
                          {formatDate(item.created_at)}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-center">
                        {isDeleted ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                            <EyeOff className="size-3" />
                            Đã ẩn
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            <CheckCircle2 className="size-3" />
                            Hiển thị
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewArticle(item)
                              setIsPreviewModalOpen(true)
                            }}
                            className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                            title="Xem trước bài viết"
                          >
                            <Eye className="size-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setEditingArticle(item)
                              setIsFormModalOpen(true)
                            }}
                            className="p-1.5 rounded-lg text-teal-600 hover:bg-teal-500/10 transition-colors cursor-pointer"
                            title="Chỉnh sửa bài viết"
                          >
                            <Pencil className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 5. Numbered Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="p-4 border-t border-border flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              Trang {page} / {pagination.totalPages} (Tổng {pagination.total} bài viết)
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

      {/* Modals */}
      {isFormModalOpen && (
        <DoctorArticleModal
          isOpen={isFormModalOpen}
          editArticle={editingArticle}
          onClose={() => {
            setIsFormModalOpen(false)
            setEditingArticle(null)
          }}
          onSuccess={loadData}
        />
      )}

      {isPreviewModalOpen && (
        <DoctorArticlePreviewModal
          isOpen={isPreviewModalOpen}
          article={previewArticle}
          onClose={() => {
            setIsPreviewModalOpen(false)
            setPreviewArticle(null)
          }}
          onEdit={(art) => {
            setIsPreviewModalOpen(false)
            setEditingArticle(art)
            setIsFormModalOpen(true)
          }}
        />
      )}
    </div>
  )
}
