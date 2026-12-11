import { NextResponse } from 'next/server'
import { createServerSupabase } from '@/utils/supabase/admin'
import {
  hashPassword,
  setSessionCookie,
  verifyMainAdminPassword,
  verifyPassword,
  type SessionUser,
} from '@/utils/auth'

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null)
    const rawCode = typeof body?.studentCode === 'string' ? body.studentCode.trim() : ''
    const password = typeof body?.password === 'string' ? body.password : ''

    if (!rawCode || !password) {
      return NextResponse.json(
        { error: 'Vui lòng nhập đầy đủ mã định danh và mật khẩu!' },
        { status: 400 }
      )
    }

    // 1. Tài khoản ADMIN chính (xác thực 100% trên server từ biến môi trường)
    if (rawCode.toUpperCase() === 'ADMIN') {
      const check = verifyMainAdminPassword(password)
      if (!check.configured) {
        return NextResponse.json(
          {
            error:
              'Chưa cấu hình biến môi trường ADMIN_PASSWORD_HASH hoặc ADMIN_PASSWORD trên máy chủ!',
          },
          { status: 500 }
        )
      }
      if (!check.valid) {
        return NextResponse.json(
          { error: 'Mật khẩu tài khoản ADMIN chính không chính xác!' },
          { status: 401 }
        )
      }

      const adminUser: Omit<SessionUser, 'exp'> = {
        id: 'ADMIN',
        student_code: 'ADMIN',
        full_name: 'Quản trị viên hệ thống',
        role: 'admin',
        isMainAdmin: true,
        permissions: null,
      }

      const response = NextResponse.json({
        user: adminUser,
        redirectTo: '/admin',
      })
      return setSessionCookie(response, adminUser)
    }

    // 2. Tài khoản trong Supabase (Học sinh, Trợ giảng, Admin phụ) — chỉ lấy cột cần thiết
    const supabase = createServerSupabase()
    const { data, error } = await supabase
      .from('users')
      .select('id, student_code, full_name, password, role, permissions')
      .ilike('student_code', rawCode)
      .limit(1)

    if (error) {
      return NextResponse.json(
        { error: 'Lỗi kết nối cơ sở dữ liệu. Vui lòng thử lại sau!' },
        { status: 500 }
      )
    }

    if (!data || data.length === 0) {
      return NextResponse.json(
        { error: 'Mã định danh không tồn tại trên hệ thống!' },
        { status: 401 }
      )
    }

    const dbUser = data[0]
    const verified = verifyPassword(password, dbUser.password)
    if (!verified.valid) {
      return NextResponse.json({ error: 'Mật khẩu không chính xác!' }, { status: 401 })
    }

    // Tự động nâng cấp ngầm mật khẩu cũ (plaintext) sang scrypt hash an toàn
    if (verified.needsRehash) {
      const newHash = hashPassword(password)
      await supabase.from('users').update({ password: newHash }).eq('id', dbUser.id)
    }

    const codeUpper = (dbUser.student_code || '').toUpperCase()
    const normalizedRole: SessionUser['role'] =
      dbUser.role === 'admin' || codeUpper.startsWith('ADMIN')
        ? 'admin'
        : dbUser.role === 'assistant' || codeUpper.startsWith('TA')
        ? 'assistant'
        : 'student'

    const sessionUser: Omit<SessionUser, 'exp'> = {
      id: String(dbUser.id),
      student_code: dbUser.student_code,
      full_name: dbUser.full_name,
      role: normalizedRole,
      isMainAdmin: codeUpper === 'ADMIN',
      permissions: dbUser.permissions || null,
    }

    const redirectTo = normalizedRole === 'student' ? '/dashboard' : '/admin'
    const response = NextResponse.json({
      user: sessionUser,
      redirectTo,
    })

    return setSessionCookie(response, sessionUser)
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi máy chủ khi đăng nhập.' },
      { status: 500 }
    )
  }
}
