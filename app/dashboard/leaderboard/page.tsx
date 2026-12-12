'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Trophy, Award, Crown, Sparkles } from 'lucide-react'
import { apiFetch, ApiError } from '@/utils/apiClient'
import { ListCardSkeleton } from '@/components/ui/Skeleton'
import { ErrorRetry } from '@/components/ui/ErrorRetry'
import { useTheme } from '@/components/theme/ThemeProvider'
import { DaoBlossomIcon, MaiBlossomIcon } from '@/components/tet/TetArtwork'

interface RankItem {
  id: string
  full_name: string
  student_code: string
  completedCount: number
  goodCount: number
}

interface SessionMe {
  user: {
    id: string
    role: 'student' | 'assistant' | 'admin'
  }
}

export default function LeaderboardPage() {
  const [ranking, setRanking] = useState<RankItem[]>([])
  const [isPublic, setIsPublic] = useState(true)
  const [userRole, setUserRole] = useState<'student' | 'assistant' | 'admin'>('student')
  const [currentUserId, setCurrentUserId] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const router = useRouter()
  const { isTet } = useTheme()

  const loadLeaderboard = useCallback(async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      // Gọi song song thông tin phiên + API BXH có Vercel CDN Cache (s-maxage=60, SWR=300)
      const [meRes, publicRes] = await Promise.all([
        apiFetch<SessionMe>('/api/auth/me').catch(() => null),
        apiFetch<{ isPublic: boolean; ranking: RankItem[] }>('/api/public/leaderboard'),
      ])

      const role = meRes?.user?.role || 'student'
      setUserRole(role)
      setCurrentUserId(meRes?.user?.id || '')
      setIsPublic(publicRes.isPublic)

      if (!publicRes.isPublic && (role === 'admin' || role === 'assistant')) {
        // Admin/Trợ giảng vẫn xem được BXH kể cả khi đang ẩn với học sinh
        const adminRes = await apiFetch<{ isPublic: boolean; ranking: RankItem[] }>(
          '/api/admin/leaderboard'
        )
        setRanking(adminRes.ranking || [])
      } else {
        setRanking(publicRes.ranking || [])
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Lỗi tải bảng xếp hạng.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadLeaderboard()
  }, [loadLeaderboard])

  const handleGoBack = () => {
    if (userRole === 'admin' || userRole === 'assistant') {
      router.push('/admin')
    } else {
      router.push('/dashboard')
    }
  }

  const top3 = ranking.slice(0, 3)

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleGoBack}
            className="btn-3d btn-3d-white px-4 py-2 text-xs sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại</span>
          </button>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            {isTet ? (
              <>
                <MaiBlossomIcon className="h-6 w-6" />
                <span className="text-red-700">Bảng Vàng Trạng Nguyên</span>
                <DaoBlossomIcon className="h-6 w-6" />
              </>
            ) : (
              <>
                <Trophy className="h-6 w-6 text-amber-500" />
                <span>Bảng Vàng Thi Đua</span>
              </>
            )}
          </h1>
        </div>

        {!isPublic && (userRole === 'admin' || userRole === 'assistant') && (
          <div className="p-3 bg-amber-50 border-2 border-amber-200 rounded-2xl text-xs font-extrabold text-amber-800 text-center">
            Bảng xếp hạng hiện đang tạm ẩn với học sinh (chỉ Quản trị viên / Trợ giảng thấy được).
          </div>
        )}

        {/* Bục vinh danh Top 3 dễ thương — Nâng cấp thành Trạng Nguyên / Bảng Nhãn / Thám Hoa dịp Tết */}
        {!loading && !errorMsg && (isPublic || userRole !== 'student') && top3.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {top3.map((st, idx) => {
              const tetTitles = ['Trạng Nguyên', 'Bảng Nhãn', 'Thám Hoa']
              const styles = isTet
                ? idx === 0
                  ? 'tet-royal-banner text-white'
                  : idx === 1
                  ? 'tet-royal-card'
                  : 'study-card border-rose-300 bg-gradient-to-b from-rose-50/70 to-white'
                : idx === 0
                ? 'study-card border-amber-300 bg-gradient-to-b from-amber-50 to-white'
                : idx === 1
                ? 'study-card border-slate-300 bg-gradient-to-b from-slate-50 to-white'
                : 'study-card border-orange-300 bg-gradient-to-b from-orange-50 to-white'

              const badgeColor =
                idx === 0
                  ? 'bg-amber-300 text-red-900'
                  : idx === 1
                  ? isTet
                    ? 'bg-red-600 text-amber-100'
                    : 'bg-slate-300 text-slate-800'
                  : 'bg-orange-400 text-white'

              const isFirstTet = isTet && idx === 0

              return (
                <div key={st.id} className={`${styles} rounded-3xl p-4 text-center space-y-2`}>
                  <div
                    className={`inline-flex h-11 w-11 rounded-2xl items-center justify-center font-black text-base mx-auto shadow-xs ${badgeColor}`}
                  >
                    {idx === 0 ? <Crown className="h-6 w-6" /> : `#${idx + 1}`}
                  </div>
                  {isTet && (
                    <span
                      className={`inline-block text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                        isFirstTet
                          ? 'bg-amber-300/25 text-amber-200 border border-amber-300/50'
                          : 'bg-amber-100 text-red-700'
                      }`}
                    >
                      {tetTitles[idx]}
                    </span>
                  )}
                  <div>
                    <p
                      className={`font-black text-sm sm:text-base truncate ${
                        isFirstTet ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {st.full_name}
                    </p>
                    <p
                      className={`text-xs font-bold ${
                        isFirstTet
                          ? 'text-amber-200'
                          : isTet
                          ? 'text-red-600'
                          : 'text-indigo-600'
                      }`}
                    >
                      {st.student_code}
                    </p>
                  </div>
                  <div
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black ${
                      isFirstTet
                        ? 'bg-amber-300 text-red-900'
                        : isTet
                        ? 'bg-amber-100 text-red-800'
                        : 'bg-indigo-50 text-indigo-700'
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                    <span>{st.completedCount} bài đã nộp</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <div className="study-card overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-800 font-black">
              <Trophy className="h-5 w-5 text-amber-500" />
              <span>Xếp hạng toàn hệ thống</span>
            </div>
            <span className="text-[11px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              CDN Cache siêu nhanh
            </span>
          </div>

          {errorMsg ? (
            <div className="p-5">
              <ErrorRetry message={errorMsg} onRetry={loadLeaderboard} />
            </div>
          ) : loading ? (
            <ListCardSkeleton rows={5} />
          ) : !isPublic && userRole === 'student' ? (
            <div className="p-12 text-center text-slate-500 space-y-2">
              <Trophy className="h-12 w-12 text-slate-300 mx-auto" />
              <p className="font-extrabold">
                Bảng xếp hạng hiện đang tạm ẩn theo cài đặt của Giáo viên.
              </p>
            </div>
          ) : ranking.length === 0 ? (
            <div className="p-10 text-center text-slate-500 font-bold">Chưa có dữ liệu học tập.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {ranking.map((item, index) => {
                const isMe = currentUserId && String(item.id) === String(currentUserId)
                return (
                  <div
                    key={item.id}
                    className={`p-4 px-5 flex justify-between items-center gap-3 transition ${
                      isMe ? 'bg-indigo-50/70' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`h-9 w-9 rounded-2xl flex items-center justify-center font-black text-sm shrink-0 ${
                          index === 0
                            ? 'bg-amber-100 text-amber-700'
                            : index === 1
                            ? 'bg-slate-200 text-slate-700'
                            : index === 2
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-sky-50 text-sky-700'
                        }`}
                      >
                        {index === 0 ? <Trophy className="h-5 w-5" /> : index + 1}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-black text-slate-900 text-sm sm:text-base truncate">
                          {item.full_name}{' '}
                          {isMe && (
                            <span className="text-[11px] bg-indigo-600 text-white px-2 py-0.5 rounded-full ml-1">
                              Bạn
                            </span>
                          )}
                        </h4>
                        <p className="text-xs text-indigo-600 font-bold">Mã: {item.student_code}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-xl text-xs font-black shrink-0">
                      <Award className="h-4 w-4" />
                      <span>{item.completedCount} bài</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
