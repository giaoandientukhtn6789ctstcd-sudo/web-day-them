export interface OptimizedFileResult {
  file: File
  originalSize: number
  optimizedSize: number
  savedPercent: number
  format: 'webp' | 'jpeg' | 'original'
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

/**
 * Nén ảnh phía trình duyệt sang định dạng WebP siêu nhẹ (giữ rõ nét chữ viết tay & hình học),
 * tự động fallback sang JPEG nếu trình duyệt cũ không hỗ trợ xuất WebP.
 */
export function optimizeImageToWebP(
  file: File,
  options?: { maxDimension?: number; quality?: number }
): Promise<OptimizedFileResult> {
  const maxDimension = options?.maxDimension ?? 1280
  const quality = options?.quality ?? 0.82

  return new Promise((resolve) => {
    if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
      resolve({
        file,
        originalSize: file.size,
        optimizedSize: file.size,
        savedPercent: 0,
        format: 'original',
      })
      return
    }

    const reader = new FileReader()
    reader.onerror = () =>
      resolve({
        file,
        originalSize: file.size,
        optimizedSize: file.size,
        savedPercent: 0,
        format: 'original',
      })

    reader.onload = (event) => {
      const img = new Image()
      img.onerror = () =>
        resolve({
          file,
          originalSize: file.size,
          optimizedSize: file.size,
          savedPercent: 0,
          format: 'original',
        })

      img.onload = () => {
        let { width, height } = img
        if (width > height && width > maxDimension) {
          height = Math.round((height * maxDimension) / width)
          width = maxDimension
        } else if (height >= width && height > maxDimension) {
          width = Math.round((width * maxDimension) / height)
          height = maxDimension
        }

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve({
            file,
            originalSize: file.size,
            optimizedSize: file.size,
            savedPercent: 0,
            format: 'original',
          })
          return
        }

        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(img, 0, 0, width, height)

        const baseName = file.name.replace(/\.[^/.]+$/, '') || 'image'

        canvas.toBlob(
          (webpBlob) => {
            if (webpBlob && webpBlob.type === 'image/webp' && webpBlob.size > 0) {
              const outFile = new File([webpBlob], `${baseName}.webp`, {
                type: 'image/webp',
                lastModified: Date.now(),
              })
              const savedPercent =
                file.size > 0
                  ? Math.max(0, Math.round((1 - outFile.size / file.size) * 100))
                  : 0
              resolve({
                file: outFile,
                originalSize: file.size,
                optimizedSize: outFile.size,
                savedPercent,
                format: 'webp',
              })
              return
            }

            // Fallback sang JPEG nếu trình duyệt không hỗ trợ WebP
            canvas.toBlob(
              (jpegBlob) => {
                if (jpegBlob && jpegBlob.size > 0) {
                  const outFile = new File([jpegBlob], `${baseName}.jpg`, {
                    type: 'image/jpeg',
                    lastModified: Date.now(),
                  })
                  const savedPercent =
                    file.size > 0
                      ? Math.max(0, Math.round((1 - outFile.size / file.size) * 100))
                      : 0
                  resolve({
                    file: outFile,
                    originalSize: file.size,
                    optimizedSize: outFile.size,
                    savedPercent,
                    format: 'jpeg',
                  })
                } else {
                  resolve({
                    file,
                    originalSize: file.size,
                    optimizedSize: file.size,
                    savedPercent: 0,
                    format: 'original',
                  })
                }
              },
              'image/jpeg',
              0.82
            )
          },
          'image/webp',
          quality
        )
      }

      img.src = event.target?.result as string
    }

    reader.readAsDataURL(file)
  })
}

export function getViewingUrl(url: string): string {
  if (!url) return '#'
  const lower = url.toLowerCase().split('?')[0]
  if (lower.endsWith('.pdf') || lower.endsWith('.doc') || lower.endsWith('.docx')) {
    return `https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`
  }
  return url
}

export function isImageUrl(url: string | null | undefined): boolean {
  if (!url) return false
  return /\.(webp|png|jpe?g|gif)(\?.*)?$/i.test(url)
}
