'use client'

import { AlertTriangle, RefreshCw } from 'lucide-react'

interface ErrorRetryProps {
  message: string
  onRetry: () => void
  compact?: boolean
}

export function ErrorRetry({ message, onRetry, compact = false }: ErrorRetryProps) {
  return (
    <div
      className={`${
        compact ? 'p-4' : 'p-6 sm:p-8'
      } rounded-2xl bg-rose-50/90 border-2 border-rose-200 text-center space-y-3`}
    >
      <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <div className="space-y-1">
        <p className="font-extrabold text-rose-800 text-sm sm:text-base">
          Không thể tải dữ liệu
        </p>
        <p className="text-xs sm:text-sm text-rose-600 font-medium max-w-md mx-auto">
          {message}
        </p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="btn-3d btn-3d-rose px-5 py-2 text-xs sm:text-sm"
      >
        <RefreshCw className="h-4 w-4" />
        <span>Thử lại ngay</span>
      </button>
    </div>
  )
}
