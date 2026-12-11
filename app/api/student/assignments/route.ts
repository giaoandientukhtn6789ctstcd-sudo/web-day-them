import { NextResponse } from 'next/server'
import { requireSession } from '@/utils/auth'
import { createServerSupabase, getPublicStorageUrl } from '@/utils/supabase/admin'

export async function GET() {
  const auth = await requireSession()
  if (auth.error) return auth.error

  const studentId = auth.session.id

  try {
    const supabase = createServerSupabase()

    const [{ data: studentClasses }, { data: assignData }, { data: subData }] = await Promise.all([
      supabase
        .from('class_students')
        .select('class_id, classes:class_id (class_name)')
        .eq('student_id', studentId),
      supabase
        .from('assignments')
        .select('id, title, description, quiz_link, class_name, due_date, file_url, created_at')
        .order('created_at', { ascending: false }),
      supabase
        .from('submissions')
        .select('id, assignment_id, content, file_url, status, evaluation, created_at')
        .eq('student_id', studentId),
    ])

    const myClassNames = (studentClasses || [])
      .map((sc: { classes?: { class_name?: string } | { class_name?: string }[] | null }) => {
        if (!sc.classes) return null
        return Array.isArray(sc.classes) ? sc.classes[0]?.class_name : sc.classes.class_name
      })
      .filter(Boolean) as string[]

    const subMap = new Map((subData || []).map((s) => [s.assignment_id, s]))

    const filteredAssignments = (assignData || [])
      .filter((item) => {
        if (!item.class_name || item.class_name === 'Tất cả các lớp' || item.class_name === 'all') {
          return true
        }
        return myClassNames.includes(item.class_name)
      })
      .map((item) => {
        const sub = subMap.get(item.id) || null
        const resolvedSubFiles = sub?.file_url
          ? sub.file_url
              .split(',')
              .map((u: string) => getPublicStorageUrl(u.trim()))
              .filter(Boolean)
          : []

        return {
          ...item,
          resolved_file_url: item.file_url ? getPublicStorageUrl(item.file_url) : null,
          submission: sub
            ? {
                ...sub,
                resolved_file_urls: resolvedSubFiles,
              }
            : null,
        }
      })

    return NextResponse.json(
      { assignments: filteredAssignments },
      { headers: { 'Cache-Control': 'private, no-store' } }
    )
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi tải danh sách bài tập' },
      { status: 500 }
    )
  }
}
