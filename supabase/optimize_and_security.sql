-- ============================================================================
-- LỚP HỌC THÊM THĂNG TIẾN — TỐI ƯU HÓA HIỆU NĂNG & BẢO MẬT SUPABASE FREE
-- Chạy an toàn nhiều lần trong Supabase Dashboard -> SQL Editor
-- ============================================================================

-- ----------------------------------------------------------------------------
-- PHẦN 1: KIỂM TRA & BỔ SUNG CỘT created_at CÒN THIẾU
-- ----------------------------------------------------------------------------
ALTER TABLE IF EXISTS public.users
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE IF EXISTS public.classes
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE IF EXISTS public.class_students
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE IF EXISTS public.assignments
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE IF EXISTS public.submissions
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE IF EXISTS public.attendance
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE IF EXISTS public.notifications
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- ----------------------------------------------------------------------------
-- PHẦN 2: TẠO INDEX TĂNG TỐC TRUY VẤN (100% MIỄN PHÍ TRÊN SUPABASE FREE)
-- ----------------------------------------------------------------------------

-- Bảng users: tăng tốc đăng nhập theo student_code và lọc theo role
CREATE INDEX IF NOT EXISTS idx_users_student_code
  ON public.users (student_code);

CREATE INDEX IF NOT EXISTS idx_users_role_fullname
  ON public.users (role, full_name);

-- Bảng class_students: tăng tốc danh sách lớp theo STT và tìm lớp của 1 học sinh
CREATE INDEX IF NOT EXISTS idx_class_students_class_stt
  ON public.class_students (class_id, stt);

CREATE INDEX IF NOT EXISTS idx_class_students_student
  ON public.class_students (student_id);

-- Bảng classes: tăng tốc sắp xếp tên lớp
CREATE INDEX IF NOT EXISTS idx_classes_class_name
  ON public.classes (class_name);

-- Bảng assignments: tăng tốc tải bài tập mới nhất và lọc theo lớp
CREATE INDEX IF NOT EXISTS idx_assignments_created_desc
  ON public.assignments (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_assignments_class_created
  ON public.assignments (class_name, created_at DESC);

-- Bảng submissions: tăng tốc đối chiếu bài nộp học sinh & đếm bảng xếp hạng
CREATE INDEX IF NOT EXISTS idx_submissions_student_assignment
  ON public.submissions (student_id, assignment_id);

CREATE INDEX IF NOT EXISTS idx_submissions_assignment_created
  ON public.submissions (assignment_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_submissions_created_desc
  ON public.submissions (created_at DESC);

-- Bảng attendance: tăng tốc điểm danh theo lớp/ngày và lịch sử chuyên cần cá nhân
CREATE INDEX IF NOT EXISTS idx_attendance_class_date
  ON public.attendance (class_id, attendance_date);

CREATE INDEX IF NOT EXISTS idx_attendance_student_date_desc
  ON public.attendance (student_id, attendance_date DESC);

-- Bảng notifications: tăng tốc đếm thông báo chưa đọc & hộp thư mới nhất
CREATE INDEX IF NOT EXISTS idx_notifications_student_unread_created
  ON public.notifications (student_id, is_read, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notifications_created_desc
  ON public.notifications (created_at DESC);

-- ----------------------------------------------------------------------------
-- PHẦN 3: TẠO BUCKET CÔNG KHAI 'assignments' NẾU CHƯA CÓ (LƯU ẢNH WebP & TÀI LIỆU)
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('assignments', 'assignments', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Cho phép xem công khai tệp trong bucket assignments (phục vụ tải đề & ảnh WebP qua CDN)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND policyname = 'Public read assignments bucket'
  ) THEN
    CREATE POLICY "Public read assignments bucket"
      ON storage.objects FOR SELECT
      USING (bucket_id = 'assignments');
  END IF;
END $$;

-- ----------------------------------------------------------------------------
-- PHẦN 4 (TÙY CHỌN BẢO MẬT CAO): BẬT ROW LEVEL SECURITY (RLS)
-- QUAN TRỌNG: CHỈ BỎ DẤU COMMENT PHẦN DƯỚI SAU KHI BẠN ĐÃ THÊM BIẾN MÔI TRƯỜNG
-- SUPABASE_SERVICE_ROLE_KEY VÀO VERCEL & .env.local!
-- Khi bật RLS không có policy cho 'anon', mọi truy cập trực tiếp từ trình duyệt
-- sẽ bị chặn 100%, chỉ có Next.js Server API Routes (dùng Service Role Key) được phép đọc/ghi.
-- ----------------------------------------------------------------------------

/*
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

-- Thu hồi quyền đọc/ghi trực tiếp của role anon trên các bảng nhạy cảm (nếu từng mở rộng)
REVOKE ALL ON public.users FROM anon;
REVOKE ALL ON public.submissions FROM anon;
REVOKE ALL ON public.attendance FROM anon;
REVOKE ALL ON public.notifications FROM anon;
REVOKE ALL ON public.system_settings FROM anon;
REVOKE ALL ON public.classes FROM anon;
REVOKE ALL ON public.class_students FROM anon;
REVOKE ALL ON public.assignments FROM anon;
*/
