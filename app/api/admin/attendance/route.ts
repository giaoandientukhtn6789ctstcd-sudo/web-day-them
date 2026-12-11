import { NextResponse } from 'next/server'
import { requireAdmin } from '@/utils/auth'
import { createServerSupabase } from '@/utils/supabase/admin'

const VALID_STATUS = new Set(['Present', 'Late', 'Absent'])

function calculateLateMinutes(checkInTime: string, startTime: string): number {
  if (!checkInTime || !startTime) return 0
  const [checkInH, checkInM] = checkInTime.split(':').map(Number)
  const [startH, startM] = startTime.split(':').map(Number)
  if ([checkInH, checkInM, startH, startM].some((n) => Number.isNaN(n))) return 0
  const diff = checkInH * 60 + checkInM - (startH * 60 + startM)
  return diff > 0 ? diff : 0
}

function getVietnamTimeHHMMSS(): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date())
}

export async function GET(request: Request) {
  const auth = await requireAdmin()
  if (auth.error) return auth.error

  try {
    const { searchParams } = new URL(request.url)
    const classId = searchParams.get('classId')?.trim()
    const date = searchParams.get('date')?.trim()

    if (!classId || !date) {
      return NextResponse.json({ error: 'Thiếu classId hoặc ngày điểm danh.' }, { status: 400 })
    }

    const supabase = createServerSupabase()
    const [{ data: classStudents }, { data: attendances }] = await Promise.all([
      supabase
        .from('class_students')
        .select('stt, users:student_id (id, full_name, student_code)')
        .eq('class_id', classId)
        .order('stt', { ascending: true }),
      supabase
        .from('attendance')
        .select('id, class_id, student_id, attendance_date, status, check_in_time, late_minutes')
        .eq('class_id', classId)
        .eq('attendance_date', date),
    ])

    return NextResponse.json(
      {
        students: classStudents || [],
        records: attendances || [],
      },
      { headers: { 'Cache-Control': 'private, no-store' } }
    )
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi tải danh sách điểm danh' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin()
  if (auth.error) return auth.error

  try {
    const body = await request.json().catch(() => null)
    const classId = typeof body?.classId === 'string' ? body.classId.trim() : ''
    const studentId = typeof body?.studentId === 'string' ? body.studentId.trim() : ''
    const attendanceDate = typeof body?.attendanceDate === 'string' ? body.attendanceDate.trim() : ''
    const status = typeof body?.status === 'string' ? body.status.trim() : ''
    const startTime = typeof body?.startTime === 'string' ? body.startTime.trim() : '18:30'

    if (!classId || !studentId || !attendanceDate || !VALID_STATUS.has(status)) {
      return NextResponse.json({ error: 'Dữ liệu điểm danh không hợp lệ.' }, { status: 400 })
    }

    const timeString = getVietnamTimeHHMMSS()
    const lateMins = status === 'Late' ? calculateLateMinutes(timeString, startTime) : 0

    const supabase = createServerSupabase()
    const recordPayload = {
      class_id: classId,
      student_id: studentId,
      attendance_date: attendanceDate,
      status,
      check_in_time: timeString,
      late_minutes: lateMins,
    }

    const { error } = await supabase
      .from('attendance')
      .upsert(recordPayload, { onConflict: 'class_id,student_id,attendance_date' })

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    // Tự động gửi cảnh báo chuyên cần cho học sinh khi Vắng hoặc Đi trễ
    if (status === 'Absent') {
      await supabase.from('notifications').insert([
        {
          student_id: studentId,
          title: 'Cảnh báo vắng mặt',
          message: `Bạn đã bị ghi nhận vắng mặt trong buổi học ngày ${attendanceDate}.`,
          type: 'warning',
        },
      ])
    } else if (status === 'Late') {
      await supabase.from('notifications').insert([
        {
          student_id: studentId,
          title: 'Cảnh báo đi trễ',
          message: `Bạn đã đi trễ ${lateMins} phút trong buổi học ngày ${attendanceDate} (Check-in: ${timeString}).`,
          type: 'warning',
        },
      ])
    }

    return NextResponse.json({ ok: true, record: recordPayload })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi lưu điểm danh' },
      { status: 500 }
    )
  }
}
