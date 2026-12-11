import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { SESSION_COOKIE_NAME, verifySessionEdge } from '@/utils/sessionEdge'

const MAIN_ADMIN_ONLY_PATHS = ['/admin/classes', '/admin/students', '/admin/settings']

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value
  const session = await verifySessionEdge(token)

  if (pathname.startsWith('/admin')) {
    if (!session) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('next', pathname)
      return NextResponse.redirect(loginUrl)
    }

    if (session.role !== 'admin' && session.role !== 'assistant') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }

    const isRestricted = MAIN_ADMIN_ONLY_PATHS.some((p) => pathname.startsWith(p))
    if (isRestricted && !session.isMainAdmin) {
      return NextResponse.redirect(new URL('/admin?denied=main_admin', request.url))
    }
  }

  if (pathname.startsWith('/dashboard')) {
    if (!session) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('next', pathname)
      return NextResponse.redirect(loginUrl)
    }

    // Admin/TA chỉ được vào trang Bảng xếp hạng bên /dashboard/leaderboard; các trang khác đưa về /admin
    if (
      (session.role === 'admin' || session.role === 'assistant') &&
      !pathname.startsWith('/dashboard/leaderboard')
    ) {
      return NextResponse.redirect(new URL('/admin', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/dashboard/:path*'],
}
