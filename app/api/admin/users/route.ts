import { NextResponse } from 'next/server'
import { hashPassword, requireAdmin, requireMainAdmin } from '@/utils/auth'
import { createServerSupabase } from '@/utils/supabase/admin'

/**
 * Quản lý tài khoản — KHÔNG BAO GIỜ trả cột password về trình duyệt.
 * - GET ?role=student&lite=1: cho Admin/TA lấy danh sách học sinh chọn gửi thông báo / lớp.
 * - GET (đầy đủ): chỉ Main Admin.
 * - POST / PATCH (đặt lại mật khẩu) / DELETE: chỉ Main Admin.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const roleFilter = searchParams.get('role')
  const isLiteStudentList = roleFilter === 'student' && searchParams.get('lite') === '1'

  const auth = isLiteStudentList ? await requireAdmin() : await requireMainAdmin()
  if (auth.error) return auth.error

  try {
    const supabase = createServerSupabase()

    if (isLiteStudentList) {
      const { data, error } = await supabase
        .from('users')
        .select('id, full_name, student_code')
        .eq('role', 'student')
        .order('full_name', { ascending: true })

      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
      return NextResponse.json({ users: data || [] })
    }

    let query = supabase
      .from('users')
      .select('id, full_name, student_code, role, permissions, created_at')
      .order('created_at', { ascending: false })

    if (roleFilter) {
      query = query.eq('role', roleFilter)
    }

    const { data, error } = await query
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json(
      { users: data || [] },
      { headers: { 'Cache-Control': 'private, no-store' } }
    )
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi tải danh sách tài khoản' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  const auth = await requireMainAdmin()
  if (auth.error) return auth.error

  try {
    const body = await request.json().catch(() => null)
    const fullName = typeof body?.full_name === 'string' ? body.full_name.trim() : ''
    const studentCode = typeof body?.student_code === 'string' ? body.student_code.trim() : ''
    const rawPassword = typeof body?.password === 'string' ? body.password.trim() : ''
    const role = ['student', 'assistant', 'admin'].includes(body?.role) ? body.role : 'student'
    const permissions = role === 'assistant' ? body?.permissions || null : null

    if (!fullName || !studentCode || !rawPassword) {
      return NextResponse.json(
        { error: 'Vui lòng điền đầy đủ họ tên, mã định danh và mật khẩu!' },
        { status: 400 }
      )
    }

    if (studentCode.toUpperCase() === 'ADMIN') {
      return NextResponse.json(
        { error: 'Không thể tạo trùng mã ADMIN chính của hệ thống.' },
        { status: 400 }
      )
    }

    const hashedPassword = hashPassword(rawPassword)
    const supabase = createServerSupabase()

    const { data, error } = await supabase
      .from('users')
      .insert([
        {
          full_name: fullName,
          student_code: studentCode,
          password: hashedPassword,
          role,
          permissions,
        },
      ])
      .select('id, full_name, student_code, role, permissions, created_at')
      .single()

    if (error) {
      return NextResponse.json(
        { error: 'Lỗi tạo tài khoản (có thể mã định danh đã tồn tại): ' + error.message },
        { status: 400 }
      )
    }

    return NextResponse.json({ ok: true, user: data })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi tạo tài khoản' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  const auth = await requireMainAdmin()
  if (auth.error) return auth.error

  try {
    const body = await request.json().catch(() => null)
    const id = typeof body?.id === 'string' ? body.id.trim() : ''
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword.trim() : ''

    if (!id || !newPassword) {
      return NextResponse.json(
        { error: 'Vui lòng nhập mật khẩu mới (tối thiểu 4 ký tự).' },
        { status: 400 }
      )
    }
    if (newPassword.length < 4) {
      return NextResponse.json({ error: 'Mật khẩu mới cần ít nhất 4 ký tự.' }, { status: 400 })
    }

    const supabase = createServerSupabase()
    const { error } = await supabase
      .from('users')
      .update({ password: hashPassword(newPassword) })
      .eq('id', id)

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi đặt lại mật khẩu' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  const auth = await requireMainAdmin()
  if (auth.error) return auth.error

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')?.trim()
    if (!id) return NextResponse.json({ error: 'Thiếu ID tài khoản.' }, { status: 400 })

    const supabase = createServerSupabase()
    const { data: target } = await supabase
      .from('users')
      .select('student_code')
      .eq('id', id)
      .maybeSingle()

    const codeUpper = (target?.student_code || '').toUpperCase()
    if (codeUpper === 'ADMIN' || codeUpper === 'ADMIN01') {
      return NextResponse.json(
        { error: 'Không thể xóa tài khoản Quản trị tối cao này!' },
        { status: 400 }
      )
    }

    const { error } = await supabase.from('users').delete().eq('id', id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi xóa tài khoản' },
      { status: 500 }
    )
  }
}
