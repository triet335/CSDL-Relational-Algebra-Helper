import { LabSession } from '../types/lab';
import {
  TTNN_TP1_SQL,
  TTNN_TP2_SQL,
  BIB_TP3_SQL,
  CT_TP4_SQL,
  MT_TP5_SQL
} from './labDatabases';

export const LAB_SESSIONS: LabSession[] = [
  // =========================================================================
  // BUỔI 1 (TP1): TẠO CSDL & RÀNG BUỘC TOÀN VẸN - TRUNG TÂM NGOẠI NGỮ
  // =========================================================================
  {
    id: 'tp1',
    shortTitle: 'Buổi 1',
    title: 'Buổi 1: Tạo CSDL, Ràng buộc & Thao tác DDL/DML',
    subtitle: 'CSDL Quản lý Trung tâm Ngoại ngữ (8 bảng)',
    description:
      'Thực hành tạo bảng kèm khóa chính, khóa ngoại, ràng buộc CHECK; kiểm thử toàn vẹn tham chiếu khi INSERT/DELETE; cập nhật dữ liệu (UPDATE), thêm cột (ALTER TABLE) và sao chép bảng.',
    topics: ['CREATE TABLE', 'PK / FK', 'CHECK', 'INSERT / DELETE', 'UPDATE', 'ALTER TABLE'],
    accentColor: 'indigo',
    schemaText: `KHOAHOC (MAKH, TENKH, NGAYBD, NGAYKT)
CHUONGTRINH (MACT, TENCT)
LOAILOP (MALOAI, #MACT, TENLOAI)
LOP (MALOP, #MALOAI, TENLOP, SISO, #MAKH)
HOCVIEN (MAHV, TENHV, GIOITINH, NGAYSINH, SDT, DIACHI)
PHIEUTHU (SOPT, #MAHV, #MALOP, NGAYLAPPHIEU, THANHTIEN)
MONHOC (MAMH, TENMH)
DIEM (#MAMH, #MAHV, #MALOP, DIEM)`,
    relationshipDiagram: `CHUONGTRINH (MACT) ──< LOAILOP (MALOAI, #MACT)
                            │
                            ▼
KHOAHOC (MAKH) ──────< LOP (MALOP, #MALOAI, #MAKH)
                            │
              ┌─────────────┴─────────────┐
              ▼                           ▼
PHIEUTHU (SOPT, #MAHV, #MALOP)   DIEM (#MAMH, #MAHV, #MALOP)
              ▲                           ▲        ▲
              │                           │        │
      HOCVIEN (MAHV) ─────────────────────┘   MONHOC (MAMH)`,
    initSql: TTNN_TP1_SQL,
    questions: [
      {
        id: 'tp1-q1',
        number: 1,
        sessionId: 'tp1',
        question:
          'Tạo lược đồ CSDL Trung tâm Ngoại ngữ (8 bảng) kèm đầy đủ ràng buộc: khóa chính, khóa ngoại, NGAYKT > NGAYBD, SISO > 12, GIOITINH ∈ {0, 1}, THANHTIEN > 0 và 0 <= DIEM <= 10.',
        kind: 'theory',
        difficulty: 'Trung bình',
        hint: 'Tạo theo thứ tự bảng cha trước, bảng con sau: KHOAHOC, CHUONGTRINH, LOAILOP, LOP, HOCVIEN, PHIEUTHU, MONHOC, DIEM. Dùng PRIMARY KEY, FOREIGN KEY ... REFERENCES ..., và CHECK(...).',
        expectedSql: `SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name;`,
        explanation:
          'Trong môi trường này, 8 bảng đã được khởi tạo sẵn với đầy đủ ràng buộc (PK, FK, CHECK) để bạn có thể thực hành ngay các câu 3–13. Khi làm trên Oracle/SQL Developer, hãy chú ý tạo bảng cha (KHOAHOC, CHUONGTRINH, HOCVIEN, MONHOC) trước bảng con (LOAILOP, LOP, PHIEUTHU, DIEM).',
        oracleNote: 'Trên Oracle dùng VARCHAR2, NUMBER, DATE và CONSTRAINT tên_rb CHECK (...).'
      },
      {
        id: 'tp1-q2',
        number: 2,
        sessionId: 'tp1',
        question: 'Thêm dữ liệu đã cho vào các quan hệ và kiểm tra số lượng bản ghi của bảng HOCVIEN.',
        kind: 'query',
        difficulty: 'Dễ',
        hint: 'Dữ liệu từ tệp Insert TP1 TTNN.sql đã được nạp sẵn. Viết lệnh SELECT COUNT(*) FROM HOCVIEN để kiểm tra.',
        expectedSql: `SELECT COUNT(*) AS SO_HOC_VIEN FROM HOCVIEN;`,
        explanation: 'Tệp Insert TP1 TTNN.sql chèn dữ liệu vào cả 8 bảng theo đúng thứ tự ràng buộc khóa ngoại (tổng 116 học viên).'
      },
      {
        id: 'tp1-q3',
        number: 3,
        sessionId: 'tp1',
        question:
          "Thêm dòng dữ liệu ('PT00008','HV0012','L001','2021-06-02',1350000) vào PHIEUTHU? Dòng này có thêm vào được không? Giải thích tại sao?",
        kind: 'dml',
        difficulty: 'Dễ',
        expectError: true,
        hint: 'Thử chạy lệnh INSERT INTO PHIEUTHU VALUES (...) và quan sát lỗi khóa ngoại (FOREIGN KEY). Kiểm tra xem HV0012 có tồn tại trong HOCVIEN không!',
        expectedSql: `INSERT INTO PHIEUTHU VALUES ('PT00008', 'HV0012', 'L001', '2021-06-02', 1350000);`,
        explanation:
          'KHÔNG THÊM ĐƯỢC! Vì vi phạm ràng buộc khóa ngoại (FOREIGN KEY) tham chiếu từ PHIEUTHU(MAHV) sang HOCVIEN(MAHV): mã học viên HV0012 không tồn tại trong bảng HOCVIEN.',
        oracleNote: 'Trên Oracle báo lỗi ORA-02291: integrity constraint violated - parent key not found.'
      },
      {
        id: 'tp1-q4',
        number: 4,
        sessionId: 'tp1',
        question:
          "Thêm dòng dữ liệu ('L004','LL002','Lớp 4',10,'K001') vào LOP? Dòng này có thêm vào được không? Giải thích tại sao?",
        kind: 'dml',
        difficulty: 'Dễ',
        expectError: true,
        hint: 'Chú ý giá trị cột SISO = 10 so với ràng buộc CHECK (SISO > 12).',
        expectedSql: `INSERT INTO LOP VALUES ('L004', 'LL002', 'Lớp 4', 10, 'K001');`,
        explanation:
          'KHÔNG THÊM ĐƯỢC! Vì vi phạm ràng buộc miền giá trị CHECK (SISO > 12) trên bảng LOP (giá trị nhập vào là 10 ≤ 12).',
        oracleNote: 'Trên Oracle báo lỗi ORA-02290: check constraint violated.'
      },
      {
        id: 'tp1-q5',
        number: 5,
        sessionId: 'tp1',
        question: "Xóa khóa học có mã 'K001'. Khóa học này có xóa được không? Giải thích tại sao?",
        kind: 'dml',
        difficulty: 'Dễ',
        expectError: true,
        hint: "Dùng DELETE FROM KHOAHOC WHERE MAKH = 'K001'; và kiểm tra xem có lớp nào trong bảng LOP đang tham chiếu đến K001 không.",
        expectedSql: `DELETE FROM KHOAHOC WHERE MAKH = 'K001';`,
        explanation:
          "KHÔNG XÓA ĐƯỢC! Vì vi phạm ràng buộc khóa ngoại từ bảng LOP(MAKH) tham chiếu đến KHOAHOC(MAKH): hiện có các lớp L001, L002, L003 đang thuộc khóa học 'K001'.",
        oracleNote: 'Trên Oracle báo lỗi ORA-02292: integrity constraint violated - child record found.'
      },
      {
        id: 'tp1-q6',
        number: 6,
        sessionId: 'tp1',
        question: "Xóa khóa học có mã 'K002'. Khóa học này có xóa được không? Giải thích tại sao?",
        kind: 'dml',
        difficulty: 'Dễ',
        hint: "Dùng DELETE FROM KHOAHOC WHERE MAKH = 'K002'; — kiểm tra bảng LOP xem có lớp nào thuộc K002 không.",
        expectedSql: `DELETE FROM KHOAHOC WHERE MAKH = 'K002';`,
        dmlCheckSql: `SELECT MAKH FROM KHOAHOC ORDER BY MAKH;`,
        explanation:
          "XÓA ĐƯỢC! Vì trong bảng LOP chưa có lớp học nào tham chiếu đến mã khóa học 'K002', nên không vi phạm toàn vẹn tham chiếu."
      },
      {
        id: 'tp1-q7',
        number: 7,
        sessionId: 'tp1',
        question: "Giảm giá trị cột thành tiền của phiếu thu 'PT000001' (phiếu thu 000001) xuống 10%.",
        kind: 'dml',
        difficulty: 'Dễ',
        hint: "Dùng UPDATE PHIEUTHU SET THANHTIEN = THANHTIEN * 0.9 WHERE SOPT = 'PT000001';",
        expectedSql: `UPDATE PHIEUTHU SET THANHTIEN = THANHTIEN * 0.9 WHERE SOPT = 'PT000001';`,
        dmlCheckSql: `SELECT SOPT, THANHTIEN FROM PHIEUTHU WHERE SOPT = 'PT000001';`,
        explanation: 'Giảm 10% tức là giá trị mới bằng 90% giá trị cũ: THANHTIEN = THANHTIEN * 0.9 (từ 1,350,000 còn 1,215,000).'
      },
      {
        id: 'tp1-q8',
        number: 8,
        sessionId: 'tp1',
        question:
          "Thêm vào quan hệ LOP cột hocphi và cập nhật giá trị cho cột này: 1350000 cho loại lớp 'LL001', 1650000 cho loại lớp 'LL002'.",
        kind: 'dml',
        difficulty: 'Trung bình',
        hint: 'Chạy 3 lệnh ngăn cách bằng dấu chấm phẩy: ALTER TABLE LOP ADD COLUMN hocphi NUMERIC; sau đó 2 lệnh UPDATE LOP SET hocphi = ... WHERE MALOAI = ...;',
        expectedSql: `ALTER TABLE LOP ADD COLUMN hocphi NUMERIC;
UPDATE LOP SET hocphi = 1350000 WHERE MALOAI = 'LL001';
UPDATE LOP SET hocphi = 1650000 WHERE MALOAI = 'LL002';`,
        dmlCheckSql: `SELECT MALOP, MALOAI, hocphi FROM LOP ORDER BY MALOP;`,
        oracleNote: 'Trên Oracle dùng: ALTER TABLE LOP ADD hocphi NUMBER; (không cần chữ COLUMN).'
      },
      {
        id: 'tp1-q9',
        number: 9,
        sessionId: 'tp1',
        question:
          'Tạo bảng HOCVIEN_NAM(MAHV, TENHV, SDT, NGAYSINH, DIACHI) để lưu các học viên giới tính nam (GIOITINH = 1).',
        kind: 'dml',
        difficulty: 'Dễ',
        hint: 'Dùng CREATE TABLE HOCVIEN_NAM (MAHV TEXT PRIMARY KEY, TENHV TEXT, SDT TEXT, NGAYSINH TEXT, DIACHI TEXT);',
        expectedSql: `CREATE TABLE HOCVIEN_NAM (
  MAHV TEXT PRIMARY KEY,
  TENHV TEXT,
  SDT TEXT,
  NGAYSINH TEXT,
  DIACHI TEXT
);`,
        dmlCheckSql: `SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'HOCVIEN_NAM';`
      },
      {
        id: 'tp1-q10',
        number: 10,
        sessionId: 'tp1',
        question: 'Lấy dữ liệu tự động từ bảng HOCVIEN thêm vào bảng HOCVIEN_NAM vừa tạo (chỉ gồm học viên nam GIOITINH = 1).',
        kind: 'dml',
        difficulty: 'Trung bình',
        hint: 'Tạo bảng (nếu chưa có) rồi dùng INSERT INTO HOCVIEN_NAM SELECT MAHV, TENHV, SDT, NGAYSINH, DIACHI FROM HOCVIEN WHERE GIOITINH = 1;',
        expectedSql: `CREATE TABLE IF NOT EXISTS HOCVIEN_NAM (
  MAHV TEXT PRIMARY KEY,
  TENHV TEXT,
  SDT TEXT,
  NGAYSINH TEXT,
  DIACHI TEXT
);
INSERT INTO HOCVIEN_NAM (MAHV, TENHV, SDT, NGAYSINH, DIACHI)
SELECT MAHV, TENHV, SDT, NGAYSINH, DIACHI
FROM HOCVIEN
WHERE GIOITINH = 1;`,
        dmlCheckSql: `SELECT COUNT(*) AS SO_HV_NAM FROM HOCVIEN_NAM;`,
        explanation: 'Chú ý thứ tự các cột trong SELECT phải khớp chính xác với thứ tự cột khi tạo bảng HOCVIEN_NAM: MAHV, TENHV, SDT, NGAYSINH, DIACHI.'
      },
      {
        id: 'tp1-q11',
        number: 11,
        sessionId: 'tp1',
        question: 'Xóa bảng KHOAHOC. Bảng này có xóa được không? Giải thích tại sao?',
        kind: 'dml',
        difficulty: 'Dễ',
        expectError: true,
        hint: 'Thử chạy DROP TABLE KHOAHOC; và quan sát lỗi ràng buộc khóa ngoại từ bảng LOP.',
        expectedSql: `DROP TABLE KHOAHOC;`,
        explanation:
          'KHÔNG XÓA ĐƯỢC! Vì bảng LOP đang có khóa ngoại tham chiếu đến khóa chính MAKH của bảng KHOAHOC (muốn xóa phải xóa bảng con hoặc gỡ ràng buộc khóa ngoại trước).',
        oracleNote: 'Trên Oracle báo lỗi ORA-02449: unique/primary keys in table referenced by foreign keys.'
      },
      {
        id: 'tp1-q12',
        number: 12,
        sessionId: 'tp1',
        question: 'Xóa bảng HOCVIEN_NAM. Bảng này có xóa được không? Giải thích tại sao?',
        kind: 'dml',
        difficulty: 'Dễ',
        hint: 'Thử tạo bảng HOCVIEN_NAM (nếu chưa có) rồi chạy DROP TABLE HOCVIEN_NAM;',
        expectedSql: `CREATE TABLE IF NOT EXISTS HOCVIEN_NAM (MAHV TEXT PRIMARY KEY);
DROP TABLE HOCVIEN_NAM;`,
        dmlCheckSql: `SELECT COUNT(*) AS TON_TAI FROM sqlite_master WHERE type = 'table' AND name = 'HOCVIEN_NAM';`,
        explanation: 'XÓA ĐƯỢC! Vì không có bảng nào khác chứa khóa ngoại tham chiếu đến bảng HOCVIEN_NAM.'
      },
      {
        id: 'tp1-q13',
        number: 13,
        sessionId: 'tp1',
        question: 'Đổi kiểu dữ liệu của cột TENMH trong bảng MONHOC thành VARCHAR(100).',
        kind: 'theory',
        difficulty: 'Dễ',
        hint: 'Trên Oracle SQL dùng: ALTER TABLE MONHOC MODIFY TENMH VARCHAR2(100);',
        expectedSql: `PRAGMA table_info(MONHOC);`,
        explanation:
          'Trên Oracle/MySQL, cú pháp chuẩn là: ALTER TABLE MONHOC MODIFY TENMH VARCHAR(100); (hoặc VARCHAR2(100)). Lưu ý: SQLite dùng kiểu động (TEXT) nên không hỗ trợ cú pháp ALTER TABLE ... MODIFY COLUMN trực tiếp.',
        oracleNote: 'Oracle SQL: ALTER TABLE MONHOC MODIFY TENMH VARCHAR2(100);'
      }
    ]
  },

  // =========================================================================
  // BUỔI 2 (TP2): TRUY VẤN ĐƠN GIẢN - TRUNG TÂM NGOẠI NGỮ (20 CÂU)
  // =========================================================================
  {
    id: 'tp2',
    shortTitle: 'Buổi 2',
    title: 'Buổi 2: Truy vấn SQL đơn giản & Kết nối bảng',
    subtitle: 'CSDL Quản lý Trung tâm Ngoại ngữ (8 bảng)',
    description:
      'Luyện tập đầy đủ 20 câu truy vấn SELECT, WHERE, LIKE, BETWEEN, xử lý ngày tháng, kết nối nhiều bảng (JOIN) và các hàm kết tập cơ bản (COUNT, SUM, AVG, MAX).',
    topics: ['SELECT', 'WHERE', 'LIKE', 'DATE', 'JOIN', 'COUNT / SUM / AVG / MAX'],
    accentColor: 'emerald',
    schemaText: `KHOAHOC (MAKH, TENKH, NGAYBD, NGAYKT)
CHUONGTRINH (MACT, TENCT)
LOAILOP (MALOAI, #MACT, TENLOAI)
LOP (MALOP, #MALOAI, TENLOP, SISO, #MAKH)
HOCVIEN (MAHV, TENHV, GIOITINH, NGAYSINH, SDT, DIACHI)
PHIEUTHU (SOPT, #MAHV, #MALOP, NGAYLAPPHIEU, THANHTIEN)
MONHOC (MAMH, TENMH)
DIEM (#MAMH, #MAHV, #MALOP, DIEM)`,
    relationshipDiagram: `CHUONGTRINH (MACT) ──< LOAILOP (MALOAI, #MACT)
                            │
                            ▼
KHOAHOC (MAKH) ──────< LOP (MALOP, #MALOAI, #MAKH)
                            │
              ┌─────────────┴─────────────┐
              ▼                           ▼
PHIEUTHU (SOPT, #MAHV, #MALOP)   DIEM (#MAMH, #MAHV, #MALOP)
              ▲                           ▲        ▲
              │                           │        │
      HOCVIEN (MAHV) ─────────────────────┘   MONHOC (MAMH)`,
    initSql: TTNN_TP2_SQL,
    questions: [
      {
        id: 'tp2-q1',
        number: 1,
        sessionId: 'tp2',
        question: 'Xem nội dung của bảng KHOAHOC (và các bảng dữ liệu bằng lệnh SELECT).',
        kind: 'query',
        difficulty: 'Dễ',
        hint: 'Dùng SELECT * FROM KHOAHOC; (bạn cũng có thể xem tất cả 8 bảng ở nút "Xem dữ liệu bảng").',
        expectedSql: `SELECT * FROM KHOAHOC;`
      },
      {
        id: 'tp2-q2',
        number: 2,
        sessionId: 'tp2',
        question: 'Tìm thông tin về các học viên nam.',
        kind: 'query',
        difficulty: 'Dễ',
        hint: 'Trong bảng HOCVIEN, GIOITINH = 1 là nam, GIOITINH = 0 là nữ.',
        expectedSql: `SELECT * FROM HOCVIEN WHERE GIOITINH = 1;`
      },
      {
        id: 'tp2-q3',
        number: 3,
        sessionId: 'tp2',
        question: 'Tìm thông tin về các học viên có địa chỉ ở Cần Thơ.',
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Địa chỉ trong bảng có dạng 'Cờ Đỏ - Cần Thơ', 'Phong Điền- Cần Thơ', nên dùng LIKE '%Cần Thơ%'.",
        expectedSql: `SELECT * FROM HOCVIEN WHERE DIACHI LIKE '%Cần Thơ%';`
      },
      {
        id: 'tp2-q4',
        number: 4,
        sessionId: 'tp2',
        question: "Tìm thông tin về các lớp học của 'Khóa 1'.",
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Kết nối LOP với KHOAHOC theo MAKH và lọc TENKH = 'Khóa 1'.",
        expectedSql: `SELECT LOP.* FROM LOP JOIN KHOAHOC ON LOP.MAKH = KHOAHOC.MAKH WHERE KHOAHOC.TENKH = 'Khóa 1';`
      },
      {
        id: 'tp2-q5',
        number: 5,
        sessionId: 'tp2',
        question: "Tìm mã và họ tên học viên có học 'Khóa 1'.",
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Học viên đăng ký lớp thông qua bảng PHIEUTHU. Kết nối HOCVIEN, PHIEUTHU, LOP, KHOAHOC với TENKH = 'Khóa 1'. Dùng DISTINCT để tránh trùng.",
        expectedSql: `SELECT DISTINCT HV.MAHV, HV.TENHV
FROM HOCVIEN HV
JOIN PHIEUTHU PT ON HV.MAHV = PT.MAHV
JOIN LOP L ON PT.MALOP = L.MALOP
JOIN KHOAHOC KH ON L.MAKH = KH.MAKH
WHERE KH.TENKH = 'Khóa 1';`
      },
      {
        id: 'tp2-q6',
        number: 6,
        sessionId: 'tp2',
        question: "Tìm họ tên các học viên có bao gồm chữ 'Đỗ'.",
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Dùng LIKE '%Đỗ%' trên cột TENHV của bảng HOCVIEN.",
        expectedSql: `SELECT TENHV FROM HOCVIEN WHERE TENHV LIKE '%Đỗ%';`
      },
      {
        id: 'tp2-q7',
        number: 7,
        sessionId: 'tp2',
        question: 'Tìm thông tin các học viên sinh năm 2000?',
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Dùng strftime('%Y', NGAYSINH) = '2000' hoặc NGAYSINH LIKE '2000%' (hoặc EXTRACT(YEAR FROM NGAYSINH) = 2000).",
        expectedSql: `SELECT * FROM HOCVIEN WHERE strftime('%Y', NGAYSINH) = '2000';`,
        oracleNote: 'Trên Oracle: WHERE EXTRACT(YEAR FROM NGAYSINH) = 2000 (hệ thống tự hỗ trợ cả 2 cú pháp!).'
      },
      {
        id: 'tp2-q8',
        number: 8,
        sessionId: 'tp2',
        question: 'Tìm thông tin của các học viên sinh tháng 12 năm 2001?',
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Lọc NGAYSINH LIKE '2001-12%' hoặc strftime('%Y-%m', NGAYSINH) = '2001-12'.",
        expectedSql: `SELECT * FROM HOCVIEN WHERE strftime('%Y', NGAYSINH) = '2001' AND strftime('%m', NGAYSINH) = '12';`,
        oracleNote: 'Trên Oracle: WHERE EXTRACT(MONTH FROM NGAYSINH) = 12 AND EXTRACT(YEAR FROM NGAYSINH) = 2001.'
      },
      {
        id: 'tp2-q9',
        number: 9,
        sessionId: 'tp2',
        question: 'Tìm thông tin các học viên sinh từ năm 1998 đến 2000.',
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Dùng BETWEEN '1998' AND '2000' trên năm sinh (strftime('%Y', NGAYSINH)) hoặc NGAYSINH BETWEEN '1998-01-01' AND '2000-12-31'.",
        expectedSql: `SELECT * FROM HOCVIEN WHERE CAST(strftime('%Y', NGAYSINH) AS INTEGER) BETWEEN 1998 AND 2000;`,
        oracleNote: 'Trên Oracle: WHERE EXTRACT(YEAR FROM NGAYSINH) BETWEEN 1998 AND 2000.'
      },
      {
        id: 'tp2-q10',
        number: 10,
        sessionId: 'tp2',
        question: 'Tìm thông tin các phiếu thu được thực hiện từ ngày 5 đến ngày 10 tháng 6 năm 2021?',
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Dùng NGAYLAPPHIEU BETWEEN '2021-06-05' AND '2021-06-10'.",
        expectedSql: `SELECT * FROM PHIEUTHU WHERE NGAYLAPPHIEU BETWEEN '2021-06-05' AND '2021-06-10';`
      },
      {
        id: 'tp2-q11',
        number: 11,
        sessionId: 'tp2',
        question: "In danh sách các học viên lớp 'Lớp 1' Tiếng Anh căn bản.",
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Kết nối HOCVIEN, PHIEUTHU, LOP, LOAILOP với điều kiện TENLOP = 'Lớp 1' AND TENLOAI = 'Tiếng Anh căn bản'.",
        expectedSql: `SELECT HV.*
FROM HOCVIEN HV
JOIN PHIEUTHU PT ON HV.MAHV = PT.MAHV
JOIN LOP L ON PT.MALOP = L.MALOP
JOIN LOAILOP LL ON L.MALOAI = LL.MALOAI
WHERE L.TENLOP = 'Lớp 1' AND LL.TENLOAI = 'Tiếng Anh căn bản';`
      },
      {
        id: 'tp2-q12',
        number: 12,
        sessionId: 'tp2',
        question: "In danh sách các lớp thuộc chương trình 'Tiếng Anh Tổng Quát'.",
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Kết nối LOP, LOAILOP, CHUONGTRINH với TENCT = 'Tiếng Anh Tổng Quát' (chú ý chữ hoa trong CSDL).",
        expectedSql: `SELECT L.*
FROM LOP L
JOIN LOAILOP LL ON L.MALOAI = LL.MALOAI
JOIN CHUONGTRINH CT ON LL.MACT = CT.MACT
WHERE CT.TENCT = 'Tiếng Anh Tổng Quát';`
      },
      {
        id: 'tp2-q13',
        number: 13,
        sessionId: 'tp2',
        question: "Liệt kê thông tin tất cả các phiếu thu của 'Lớp 1' Tiếng Anh A1?",
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Kết nối PHIEUTHU, LOP, LOAILOP với TENLOP = 'Lớp 1' AND TENLOAI = 'Tiếng Anh A1'.",
        expectedSql: `SELECT PT.*
FROM PHIEUTHU PT
JOIN LOP L ON PT.MALOP = L.MALOP
JOIN LOAILOP LL ON L.MALOAI = LL.MALOAI
WHERE L.TENLOP = 'Lớp 1' AND LL.TENLOAI = 'Tiếng Anh A1';`
      },
      {
        id: 'tp2-q14',
        number: 14,
        sessionId: 'tp2',
        question: "Tìm họ tên học viên, tên môn và điểm thi các môn của các học viên học 'Khóa 1'.",
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Kết nối HOCVIEN, DIEM, MONHOC, LOP, KHOAHOC với TENKH = 'Khóa 1'. Chiếu TENHV, TENMH, DIEM.",
        expectedSql: `SELECT HV.TENHV, MH.TENMH, D.DIEM
FROM HOCVIEN HV
JOIN DIEM D ON HV.MAHV = D.MAHV
JOIN MONHOC MH ON D.MAMH = MH.MAMH
JOIN LOP L ON D.MALOP = L.MALOP
JOIN KHOAHOC KH ON L.MAKH = KH.MAKH
WHERE KH.TENKH = 'Khóa 1';`
      },
      {
        id: 'tp2-q15',
        number: 15,
        sessionId: 'tp2',
        question: 'Có tất cả bao nhiêu học viên?',
        kind: 'query',
        difficulty: 'Dễ',
        hint: 'Dùng hàm COUNT(*) trên bảng HOCVIEN.',
        expectedSql: `SELECT COUNT(*) AS SO_HOC_VIEN FROM HOCVIEN;`
      },
      {
        id: 'tp2-q16',
        number: 16,
        sessionId: 'tp2',
        question: "'Lớp 1' Tiếng Anh căn bản có bao nhiêu học viên?",
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Đếm số phiếu thu (COUNT(DISTINCT PT.MAHV)) của lớp có TENLOP = 'Lớp 1' và TENLOAI = 'Tiếng Anh căn bản'.",
        expectedSql: `SELECT COUNT(DISTINCT PT.MAHV) AS SO_HOC_VIEN
FROM PHIEUTHU PT
JOIN LOP L ON PT.MALOP = L.MALOP
JOIN LOAILOP LL ON L.MALOAI = LL.MALOAI
WHERE L.TENLOP = 'Lớp 1' AND LL.TENLOAI = 'Tiếng Anh căn bản';`
      },
      {
        id: 'tp2-q17',
        number: 17,
        sessionId: 'tp2',
        question: "Tính tổng số tiền đã thu được của 'Lớp 1' Tiếng Anh căn bản.",
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Dùng SUM(PT.THANHTIEN) khi kết nối PHIEUTHU, LOP, LOAILOP với TENLOP = 'Lớp 1' AND TENLOAI = 'Tiếng Anh căn bản'.",
        expectedSql: `SELECT SUM(PT.THANHTIEN) AS TONG_TIEN
FROM PHIEUTHU PT
JOIN LOP L ON PT.MALOP = L.MALOP
JOIN LOAILOP LL ON L.MALOAI = LL.MALOAI
WHERE L.TENLOP = 'Lớp 1' AND LL.TENLOAI = 'Tiếng Anh căn bản';`
      },
      {
        id: 'tp2-q18',
        number: 18,
        sessionId: 'tp2',
        question: "Tính tổng số tiền đã thu được của 'Khóa 1'?",
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Dùng SUM(PT.THANHTIEN) khi kết nối PHIEUTHU, LOP, KHOAHOC với TENKH = 'Khóa 1'.",
        expectedSql: `SELECT SUM(PT.THANHTIEN) AS TONG_TIEN
FROM PHIEUTHU PT
JOIN LOP L ON PT.MALOP = L.MALOP
JOIN KHOAHOC KH ON L.MAKH = KH.MAKH
WHERE KH.TENKH = 'Khóa 1';`
      },
      {
        id: 'tp2-q19',
        number: 19,
        sessionId: 'tp2',
        question: "Tính điểm trung bình của học viên 'Đỗ Gia Bảo', sinh ngày 02/12/2001 học 'Lớp 1' Tiếng Anh căn bản?",
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Kết nối DIEM, HOCVIEN, LOP, LOAILOP với TENHV = 'Đỗ Gia Bảo', NGAYSINH = '2001-12-02', TENLOP = 'Lớp 1', TENLOAI = 'Tiếng Anh căn bản', tính AVG(DIEM).",
        expectedSql: `SELECT AVG(D.DIEM) AS DIEM_TB
FROM DIEM D
JOIN HOCVIEN HV ON D.MAHV = HV.MAHV
JOIN LOP L ON D.MALOP = L.MALOP
JOIN LOAILOP LL ON L.MALOAI = LL.MALOAI
WHERE HV.TENHV = 'Đỗ Gia Bảo'
  AND HV.NGAYSINH = '2001-12-02'
  AND L.TENLOP = 'Lớp 1'
  AND LL.TENLOAI = 'Tiếng Anh căn bản';`
      },
      {
        id: 'tp2-q20',
        number: 20,
        sessionId: 'tp2',
        question: 'Tìm điểm lớn nhất?',
        kind: 'query',
        difficulty: 'Dễ',
        hint: 'Dùng hàm MAX(DIEM) trên bảng DIEM.',
        expectedSql: `SELECT MAX(DIEM) AS DIEM_LON_NHAT FROM DIEM;`
      }
    ]
  },

  // =========================================================================
  // BUỔI 3 (TP3): TRUY VẤN GOM CỤM & LỒNG - CSDL THƯ VIỆN (27 CÂU)
  // =========================================================================
  {
    id: 'tp3',
    shortTitle: 'Buổi 3',
    title: 'Buổi 3: Gom cụm GROUP BY, HAVING & Truy vấn lồng',
    subtitle: 'CSDL Thư viện (4 bảng: TACPHAM, DOCGIA, SACH, MUON)',
    description:
      'Làm chủ 27 bài tập Thư viện: lọc chuỗi, so sánh ngày trả quá hạn/trước hạn, GROUP BY, HAVING, tìm giá trị lớn nhất, LEFT JOIN và kiểm tra tất cả/không có (NOT IN / EXCEPT).',
    topics: ['JOIN', 'GROUP BY', 'HAVING', 'LEFT JOIN', 'Subquery', 'EXCEPT / NOT IN'],
    accentColor: 'amber',
    schemaText: `TACPHAM (NT, tua, tacgia)
DOCGIA (ND, ho, ten, dchi, tel)
SACH (NS, nxb, #NT)
MUON (#NS, ngaymuon, hantra, ngaytra, #ND)`,
    relationshipDiagram: `TACPHAM (NT) ──< SACH (NS, #NT) ──< MUON (#NS, ngaymuon, #ND) >── DOCGIA (ND)

Đường đi kết nối chính:
• TACPHAM.NT = SACH.NT
• SACH.NS = MUON.NS
• MUON.ND = DOCGIA.ND`,
    initSql: BIB_TP3_SQL,
    questions: [
      {
        id: 'tp3-q1',
        number: 1,
        sessionId: 'tp3',
        question: 'Xem dữ liệu của bảng TACPHAM (và kiểm tra dữ liệu tất cả các bảng).',
        kind: 'query',
        difficulty: 'Dễ',
        hint: 'Dùng SELECT * FROM TACPHAM;',
        expectedSql: `SELECT * FROM TACPHAM;`
      },
      {
        id: 'tp3-q2',
        number: 2,
        sessionId: 'tp3',
        question: 'Vẽ sơ đồ liên thông giữa các bảng TACPHAM, SACH, MUON, DOCGIA.',
        kind: 'theory',
        difficulty: 'Dễ',
        hint: 'Xác định khóa chính (PK) và khóa ngoại (FK) của 4 bảng để nối chúng lại thành chuỗi liên thông.',
        expectedSql: `SELECT 'TACPHAM(NT) -> SACH(NS, NT) -> MUON(NS, ngaymuon, ND) <- DOCGIA(ND)' AS SO_DO_LIEN_THONG;`,
        explanation:
          'Sơ đồ liên thông:\n• TACPHAM (NT) ──(1:N)──> SACH (NS, #NT)\n• SACH (NS) ──(1:N)──> MUON (#NS, ngaymuon, #ND)\n• DOCGIA (ND) ──(1:N)──> MUON (#NS, ngaymuon, #ND)\nNhờ sơ đồ này, muốn tìm độc giả mượn tác phẩm nào ta đi theo đường: DOCGIA -> MUON -> SACH -> TACPHAM.'
      },
      {
        id: 'tp3-q3',
        number: 3,
        sessionId: 'tp3',
        question: "Các tác phẩm (NT, tựa) của tác giả 'Guy de Maupassant'.",
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Chọn NT, tua từ bảng TACPHAM với điều kiện tacgia = 'Guy de Maupassant'.",
        expectedSql: `SELECT NT, tua FROM TACPHAM WHERE tacgia = 'Guy de Maupassant';`
      },
      {
        id: 'tp3-q4',
        number: 4,
        sessionId: 'tp3',
        question: "Các độc giả sống ở địa chỉ '32 rue des Alouettes, 75003 Paris'.",
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Lọc trên bảng DOCGIA với dchi = '32 rue des Alouettes, 75003 Paris'.",
        expectedSql: `SELECT * FROM DOCGIA WHERE dchi = '32 rue des Alouettes, 75003 Paris';`
      },
      {
        id: 'tp3-q5',
        number: 5,
        sessionId: 'tp3',
        question: "Tìm tên nhà xuất bản các tác phẩm bao gồm từ 'Fleur'.",
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Kết nối SACH và TACPHAM theo NT, lọc tua LIKE '%Fleur%', chiếu DISTINCT nxb.",
        expectedSql: `SELECT DISTINCT S.nxb
FROM SACH S
JOIN TACPHAM T ON S.NT = T.NT
WHERE T.tua LIKE '%Fleur%';`
      },
      {
        id: 'tp3-q6',
        number: 6,
        sessionId: 'tp3',
        question: "Tìm tên các tác phẩm bắt đầu bằng 'Le'.",
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Dùng tua LIKE 'Le%' trên bảng TACPHAM.",
        expectedSql: `SELECT tua FROM TACPHAM WHERE tua LIKE 'Le%';`
      },
      {
        id: 'tp3-q7',
        number: 7,
        sessionId: 'tp3',
        question: 'Tìm tên các độc giả có mượn sách trong khoảng thời gian từ ngày 15/9/2007 đến 20/09/2007.',
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Kết nối DOCGIA và MUON theo ND, lọc ngaymuon BETWEEN '2007-09-15' AND '2007-09-20'.",
        expectedSql: `SELECT DISTINCT D.ho, D.ten
FROM DOCGIA D
JOIN MUON M ON D.ND = M.ND
WHERE M.ngaymuon BETWEEN '2007-09-15' AND '2007-09-20';`
      },
      {
        id: 'tp3-q8',
        number: 8,
        sessionId: 'tp3',
        question: "Nhà xuất bản của tác phẩm tiêu đề 'Germinal'.",
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Kết nối SACH và TACPHAM với tua = 'Germinal', chiếu DISTINCT nxb.",
        expectedSql: `SELECT DISTINCT S.nxb
FROM SACH S
JOIN TACPHAM T ON S.NT = T.NT
WHERE T.tua = 'Germinal';`
      },
      {
        id: 'tp3-q9',
        number: 9,
        sessionId: 'tp3',
        question: "Tên độc giả đã mượn tác phẩm 'Poésie'.",
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Kết nối 4 bảng DOCGIA, MUON, SACH, TACPHAM với tua = 'Poésie'.",
        expectedSql: `SELECT DISTINCT D.ho, D.ten
FROM DOCGIA D
JOIN MUON M ON D.ND = M.ND
JOIN SACH S ON M.NS = S.NS
JOIN TACPHAM T ON S.NT = T.NT
WHERE T.tua = 'Poésie';`
      },
      {
        id: 'tp3-q10',
        number: 10,
        sessionId: 'tp3',
        question: "Những độc giả nào đã mượn tác phẩm 'Les Fleurs du mal'?",
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Kết nối DOCGIA, MUON, SACH, TACPHAM với tua = 'Les Fleurs du mal'.",
        expectedSql: `SELECT DISTINCT D.ND, D.ho, D.ten
FROM DOCGIA D
JOIN MUON M ON D.ND = M.ND
JOIN SACH S ON M.NS = S.NS
JOIN TACPHAM T ON S.NT = T.NT
WHERE T.tua = 'Les Fleurs du mal';`
      },
      {
        id: 'tp3-q11',
        number: 11,
        sessionId: 'tp3',
        question: 'Tìm các tựa sách, tên độc giả của các độc giả trả sách quá thời hạn cho phép.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: 'Điều kiện trả sách quá hạn: ngaytra > hantra (ngaytra khác NULL).',
        expectedSql: `SELECT T.tua, D.ho, D.ten
FROM DOCGIA D
JOIN MUON M ON D.ND = M.ND
JOIN SACH S ON M.NS = S.NS
JOIN TACPHAM T ON S.NT = T.NT
WHERE M.ngaytra > M.hantra;`
      },
      {
        id: 'tp3-q12',
        number: 12,
        sessionId: 'tp3',
        question: 'Tìm các tựa sách, tên độc giả của các độc giả trả sách trước thời hạn.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: 'Điều kiện trả sách trước hạn: ngaytra < hantra.',
        expectedSql: `SELECT T.tua, D.ho, D.ten
FROM DOCGIA D
JOIN MUON M ON D.ND = M.ND
JOIN SACH S ON M.NS = S.NS
JOIN TACPHAM T ON S.NT = T.NT
WHERE M.ngaytra < M.hantra;`
      },
      {
        id: 'tp3-q13',
        number: 13,
        sessionId: 'tp3',
        question: "Tên độc giả đã mượn tác phẩm của 'Victor Hugo'.",
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Kết nối DOCGIA, MUON, SACH, TACPHAM với tacgia = 'Victor Hugo'.",
        expectedSql: `SELECT DISTINCT D.ho, D.ten
FROM DOCGIA D
JOIN MUON M ON D.ND = M.ND
JOIN SACH S ON M.NS = S.NS
JOIN TACPHAM T ON S.NT = T.NT
WHERE T.tacgia = 'Victor Hugo';`
      },
      {
        id: 'tp3-q14',
        number: 14,
        sessionId: 'tp3',
        question: 'Tên độc giả và các tác phẩm đã được mượn năm 2007.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Kết nối 4 bảng và lọc strftime('%Y', M.ngaymuon) = '2007'.",
        expectedSql: `SELECT DISTINCT D.ho, D.ten, T.tua
FROM DOCGIA D
JOIN MUON M ON D.ND = M.ND
JOIN SACH S ON M.NS = S.NS
JOIN TACPHAM T ON S.NT = T.NT
WHERE strftime('%Y', M.ngaymuon) = '2007';`,
        oracleNote: 'Trên Oracle: WHERE EXTRACT(YEAR FROM M.ngaymuon) = 2007.'
      },
      {
        id: 'tp3-q15',
        number: 15,
        sessionId: 'tp3',
        question: 'Tính số tác phẩm có trong thư viện.',
        kind: 'query',
        difficulty: 'Dễ',
        hint: 'Dùng COUNT(*) trên bảng TACPHAM.',
        expectedSql: `SELECT COUNT(*) AS SO_TAC_PHAM FROM TACPHAM;`
      },
      {
        id: 'tp3-q16',
        number: 16,
        sessionId: 'tp3',
        question: 'Tính số sách của mỗi tác phẩm.',
        kind: 'query',
        difficulty: 'Dễ',
        hint: 'Gom cụm bảng SACH theo NT và đếm COUNT(*).',
        expectedSql: `SELECT NT, COUNT(*) AS SO_SACH FROM SACH GROUP BY NT;`
      },
      {
        id: 'tp3-q17',
        number: 17,
        sessionId: 'tp3',
        question: 'Tìm tên của tác phẩm mà có ít nhất hai quyển sách.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: 'Kết nối TACPHAM và SACH, GROUP BY T.NT, T.tua HAVING COUNT(*) >= 2.',
        expectedSql: `SELECT T.tua
FROM TACPHAM T
JOIN SACH S ON T.NT = S.NT
GROUP BY T.NT, T.tua
HAVING COUNT(*) >= 2;`
      },
      {
        id: 'tp3-q18',
        number: 18,
        sessionId: 'tp3',
        question: 'Tìm tên tác phẩm có ít nhất 3 sách.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: 'Tương tự câu 17, đổi điều kiện HAVING COUNT(*) >= 3.',
        expectedSql: `SELECT T.tua
FROM TACPHAM T
JOIN SACH S ON T.NT = S.NT
GROUP BY T.NT, T.tua
HAVING COUNT(*) >= 3;`
      },
      {
        id: 'tp3-q19',
        number: 19,
        sessionId: 'tp3',
        question: 'Tính số tác phẩm của mỗi tác giả.',
        kind: 'query',
        difficulty: 'Dễ',
        hint: 'Gom cụm bảng TACPHAM theo tacgia và đếm COUNT(*).',
        expectedSql: `SELECT tacgia, COUNT(*) AS SO_TP FROM TACPHAM GROUP BY tacgia;`
      },
      {
        id: 'tp3-q20',
        number: 20,
        sessionId: 'tp3',
        question: 'Tính số tác giả có ít nhất hai tác phẩm.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: 'Dùng truy vấn con tìm các tác giả có HAVING COUNT(*) >= 2 rồi đếm số dòng của truy vấn con đó.',
        expectedSql: `SELECT COUNT(*) AS SO_TAC_GIA
FROM (
  SELECT tacgia
  FROM TACPHAM
  GROUP BY tacgia
  HAVING COUNT(*) >= 2
);`
      },
      {
        id: 'tp3-q21',
        number: 21,
        sessionId: 'tp3',
        question: 'Tìm số lần mượn sách của mỗi độc giả theo năm.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "GROUP BY ND, strftime('%Y', ngaymuon) trên bảng MUON và đếm COUNT(*).",
        expectedSql: `SELECT ND, strftime('%Y', ngaymuon) AS NAM, COUNT(*) AS SO_LAN_MUON
FROM MUON
GROUP BY ND, strftime('%Y', ngaymuon);`,
        oracleNote: 'Trên Oracle: GROUP BY ND, EXTRACT(YEAR FROM ngaymuon).'
      },
      {
        id: 'tp3-q22',
        number: 22,
        sessionId: 'tp3',
        question: 'Tìm tên tác phẩm có nhiều sách nhất.',
        kind: 'query',
        difficulty: 'Khó',
        hint: 'GROUP BY T.NT, T.tua và lọc HAVING COUNT(*) = (SELECT MAX(sl) FROM (SELECT COUNT(*) AS sl FROM SACH GROUP BY NT)).',
        expectedSql: `SELECT T.tua
FROM TACPHAM T
JOIN SACH S ON T.NT = S.NT
GROUP BY T.NT, T.tua
HAVING COUNT(*) = (
  SELECT MAX(sl) FROM (SELECT COUNT(*) AS sl FROM SACH GROUP BY NT)
);`,
        oracleNote: 'Trên Oracle có thể viết gọn: HAVING COUNT(*) = (SELECT MAX(COUNT(*)) FROM SACH GROUP BY NT).'
      },
      {
        id: 'tp3-q23',
        number: 23,
        sessionId: 'tp3',
        question: 'Tên nhà xuất bản xuất bản nhiều sách nhất.',
        kind: 'query',
        difficulty: 'Khó',
        hint: 'GROUP BY nxb trên bảng SACH và so sánh COUNT(*) bằng giá trị MAX của số sách theo từng nxb.',
        expectedSql: `SELECT nxb
FROM SACH
GROUP BY nxb
HAVING COUNT(*) = (
  SELECT MAX(sl) FROM (SELECT COUNT(*) AS sl FROM SACH GROUP BY nxb)
);`
      },
      {
        id: 'tp3-q24',
        number: 24,
        sessionId: 'tp3',
        question: 'Tìm tên tác phẩm có ít nhất một quyển sách không ai mượn.',
        kind: 'query',
        difficulty: 'Khó',
        hint: 'LEFT JOIN SACH với MUON theo NS, lọc những sách có M.NS IS NULL (hoặc S.NS NOT IN (SELECT NS FROM MUON)), rồi nối TACPHAM lấy DISTINCT tua.',
        expectedSql: `SELECT DISTINCT T.tua
FROM TACPHAM T
JOIN SACH S ON T.NT = S.NT
LEFT JOIN MUON M ON S.NS = M.NS
WHERE M.NS IS NULL;`
      },
      {
        id: 'tp3-q25',
        number: 25,
        sessionId: 'tp3',
        question: 'Tìm tên tác phẩm có tất cả các quyển sách đều được mượn.',
        kind: 'query',
        difficulty: 'Khó',
        hint: 'Lấy tất cả tác phẩm (có sách) TRỪ đi (EXCEPT / NOT IN) các tác phẩm có ít nhất một quyển sách chưa ai mượn (kết quả câu 24).',
        expectedSql: `SELECT T.tua
FROM TACPHAM T
WHERE T.NT NOT IN (
  SELECT S.NT
  FROM SACH S
  LEFT JOIN MUON M ON S.NS = M.NS
  WHERE M.NS IS NULL
);`,
        oracleNote: 'Trên Oracle có thể dùng MINUS thay cho EXCEPT hoặc dùng NOT IN như trên.'
      },
      {
        id: 'tp3-q26',
        number: 26,
        sessionId: 'tp3',
        question: 'Tìm họ tên độc giả chưa mượn quyển sách nào.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: 'Dùng ND NOT IN (SELECT ND FROM MUON) hoặc LEFT JOIN DOCGIA với MUON lọc M.ND IS NULL.',
        expectedSql: `SELECT ho, ten
FROM DOCGIA
WHERE ND NOT IN (SELECT ND FROM MUON);`
      },
      {
        id: 'tp3-q27',
        number: 27,
        sessionId: 'tp3',
        question: 'Tìm thông tin về nhà xuất bản của quyển sách mà chưa được ai mượn.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: 'Lọc các quyển sách trong SACH có NS NOT IN (SELECT NS FROM MUON), chiếu DISTINCT nxb.',
        expectedSql: `SELECT DISTINCT nxb
FROM SACH
WHERE NS NOT IN (SELECT NS FROM MUON);`
      }
    ]
  },

  // =========================================================================
  // BUỔI 4 (TP4): TRUY VẤN NÂNG CAO - QUẢN LÝ CÔNG TRÌNH (31 CÂU)
  // =========================================================================
  {
    id: 'tp4',
    shortTitle: 'Buổi 4',
    title: 'Buổi 4: Truy vấn nâng cao, Phép tập hợp & Phép chia',
    subtitle: 'CSDL Quản lý Công trình (7 bảng)',
    description:
      'Trọn bộ 31 câu hỏi CSDL Công trình gồm Phần tự luyện (1–21) và Phần có hướng dẫn (22–31): ngày tháng cộng khoảng thời gian, INTERSECT, EXCEPT, > ALL, Phép chia (NOT EXISTS) và Tự kết nối (Self-Join).',
    topics: ['Multi-JOIN', 'GROUP BY / HAVING', 'INTERSECT', 'EXCEPT', 'Phép chia', 'Self-Join'],
    accentColor: 'rose',
    schemaText: `KTRUCSU (HOTEN_KTS, NAMS_KTS, PHAI, NOI_TN, DCHI_LL_KTS)
CHUTHAU (TEN_THAU, TEL, DCHI_THAU)
CHUNHAN (TEN_CHU, DCHI_CHU)
CONGNHAN (HOTEN_CN, NAMS_CN, NAM_VAO_N, CH_MON)
CGTRINH (STT_CTR, TEN_CTR, DIACHI_CTR, TINH_THANH, KINH_PHI, #TEN_CHU, #TEN_THAU, NGAY_BD)
THAMGIA (#HOTEN_CN, #STT_CTR, NGAY_TGIA, SO_NGAY)
THIETKE (#HOTEN_KTS, #STT_CTR, THU_LAO)
-- Lưu ý: Dữ liệu trong bảng là chữ thường không dấu (vd: 'can tho', 'cty xd so 6', 'le kim dung')`,
    relationshipDiagram: `CHUNHAN (TEN_CHU) ────┐
                      ▼
CHUTHAU (TEN_THAU) ──> CGTRINH (STT_CTR, #TEN_CHU, #TEN_THAU)
                           │                      │
                           ▼                      ▼
CONGNHAN (HOTEN_CN) ──> THAMGIA               THIETKE <── KTRUCSU (HOTEN_KTS)
                    (#HOTEN_CN, #STT_CTR)  (#HOTEN_KTS, #STT_CTR)`,
    initSql: CT_TP4_SQL,
    questions: [
      {
        id: 'tp4-q1',
        number: 1,
        sessionId: 'tp4',
        section: 'Phần tự luyện',
        question: 'Tìm sự thông thương (sơ đồ liên kết khóa ngoại) giữa các bảng trong CSDL Công trình.',
        kind: 'theory',
        difficulty: 'Dễ',
        hint: 'Bảng trung tâm là CGTRINH (liên kết với CHUNHAN, CHUTHAU, THAMGIA và THIETKE).',
        expectedSql: `SELECT 'CHUNHAN & CHUTHAU -> CGTRINH <- THAMGIA <- CONGNHAN | CGTRINH <- THIETKE <- KTRUCSU' AS SO_DO;`,
        explanation:
          'CGTRINH là bảng trung tâm:\n• CGTRINH.TEN_CHU -> CHUNHAN.TEN_CHU\n• CGTRINH.TEN_THAU -> CHUTHAU.TEN_THAU\n• THAMGIA.STT_CTR -> CGTRINH.STT_CTR và THAMGIA.HOTEN_CN -> CONGNHAN.HOTEN_CN\n• THIETKE.STT_CTR -> CGTRINH.STT_CTR và THIETKE.HOTEN_KTS -> KTRUCSU.HOTEN_KTS'
      },
      {
        id: 'tp4-q2',
        number: 2,
        sessionId: 'tp4',
        section: 'Phần tự luyện',
        question: 'Mở bảng CGTRINH để quan sát kiểu dữ liệu và giá trị thực tế (chú ý chữ thường không dấu).',
        kind: 'query',
        difficulty: 'Dễ',
        hint: 'Dùng SELECT * FROM CGTRINH; (bạn có thể bấm "Xem dữ liệu bảng" để xem cả 7 bảng).',
        expectedSql: `SELECT * FROM CGTRINH;`
      },
      {
        id: 'tp4-q3',
        number: 3,
        sessionId: 'tp4',
        section: 'Phần tự luyện',
        question: 'Hãy cho biết thông tin về các kiến trúc sư có họ là Lê và sinh năm 1956.',
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Trong CSDL tên không dấu chữ thường: HOTEN_KTS LIKE 'le %' AND NAMS_KTS = 1956.",
        expectedSql: `SELECT * FROM KTRUCSU WHERE HOTEN_KTS LIKE 'le %' AND NAMS_KTS = 1956;`
      },
      {
        id: 'tp4-q4',
        number: 4,
        sessionId: 'tp4',
        section: 'Phần tự luyện',
        question: 'Hãy cho biết tên các công trình bắt đầu trong khoảng 1/9/1994 đến 20/10/1994.',
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Lọc trên CGTRINH với NGAY_BD BETWEEN '1994-09-01' AND '1994-10-20'.",
        expectedSql: `SELECT TEN_CTR FROM CGTRINH WHERE NGAY_BD BETWEEN '1994-09-01' AND '1994-10-20';`
      },
      {
        id: 'tp4-q5',
        number: 5,
        sessionId: 'tp4',
        section: 'Phần tự luyện',
        question: "Hãy cho biết tên và địa chỉ các công trình do chủ thầu 'công ty xây dựng số 6' ('cty xd so 6') thi công.",
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Trong bảng CGTRINH tên chủ thầu lưu là 'cty xd so 6'. Chiếu TEN_CTR, DIACHI_CTR.",
        expectedSql: `SELECT TEN_CTR, DIACHI_CTR FROM CGTRINH WHERE TEN_THAU = 'cty xd so 6';`
      },
      {
        id: 'tp4-q6',
        number: 6,
        sessionId: 'tp4',
        section: 'Phần tự luyện',
        question: 'Tìm tên và địa chỉ liên lạc của các chủ thầu thi công công trình ở Cần Thơ do kiến trúc sư Lê Kim Dung thiết kế.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Kết nối CHUTHAU, CGTRINH, THIETKE với TINH_THANH = 'can tho' AND HOTEN_KTS = 'le kim dung'.",
        expectedSql: `SELECT DISTINCT CT.TEN_THAU, CT.DCHI_THAU
FROM CHUTHAU CT
JOIN CGTRINH C ON CT.TEN_THAU = C.TEN_THAU
JOIN THIETKE TK ON C.STT_CTR = TK.STT_CTR
WHERE C.TINH_THANH = 'can tho' AND TK.HOTEN_KTS = 'le kim dung';`
      },
      {
        id: 'tp4-q7',
        number: 7,
        sessionId: 'tp4',
        section: 'Phần tự luyện',
        question: 'Hãy cho biết nơi tốt nghiệp của các kiến trúc sư đã thiết kế công trình Khách sạn quốc tế ở Cần Thơ.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Kết nối KTRUCSU, THIETKE, CGTRINH với TEN_CTR = 'khach san quoc te' AND TINH_THANH = 'can tho'.",
        expectedSql: `SELECT DISTINCT K.NOI_TN
FROM KTRUCSU K
JOIN THIETKE TK ON K.HOTEN_KTS = TK.HOTEN_KTS
JOIN CGTRINH C ON TK.STT_CTR = C.STT_CTR
WHERE C.TEN_CTR = 'khach san quoc te' AND C.TINH_THANH = 'can tho';`
      },
      {
        id: 'tp4-q8',
        number: 8,
        sessionId: 'tp4',
        section: 'Phần tự luyện',
        question: 'Cho biết họ tên, năm sinh và năm vào nghề của các công nhân có chuyên môn hàn hoặc điện đã tham gia các công trình mà chủ thầu Lê Văn Sơn đã trúng thầu.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Kết nối CONGNHAN, THAMGIA, CGTRINH với CH_MON IN ('han', 'dien') AND TEN_THAU = 'le van son'.",
        expectedSql: `SELECT DISTINCT CN.HOTEN_CN, CN.NAMS_CN, CN.NAM_VAO_N
FROM CONGNHAN CN
JOIN THAMGIA TG ON CN.HOTEN_CN = TG.HOTEN_CN
JOIN CGTRINH C ON TG.STT_CTR = C.STT_CTR
WHERE CN.CH_MON IN ('han', 'dien') AND C.TEN_THAU = 'le van son';`
      },
      {
        id: 'tp4-q9',
        number: 9,
        sessionId: 'tp4',
        section: 'Phần tự luyện',
        question: 'Những công nhân nào đã bắt đầu tham gia công trình Khách sạn Quốc tế ở Cần Thơ trong giai đoạn từ ngày 15/12/1994 đến 31/12/1994?',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Kết nối THAMGIA và CGTRINH với TEN_CTR = 'khach san quoc te', TINH_THANH = 'can tho', NGAY_TGIA BETWEEN '1994-12-15' AND '1994-12-31'.",
        expectedSql: `SELECT TG.HOTEN_CN
FROM THAMGIA TG
JOIN CGTRINH C ON TG.STT_CTR = C.STT_CTR
WHERE C.TEN_CTR = 'khach san quoc te'
  AND C.TINH_THANH = 'can tho'
  AND TG.NGAY_TGIA BETWEEN '1994-12-15' AND '1994-12-31';`
      },
      {
        id: 'tp4-q10',
        number: 10,
        sessionId: 'tp4',
        section: 'Phần tự luyện',
        question: 'Cho biết họ tên và năm sinh của các kiến trúc sư đã tốt nghiệp ở TP HCM và đã thiết kế ít nhất một công trình có kinh phí đầu tư trên 400 triệu đồng.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Kết nối KTRUCSU, THIETKE, CGTRINH với NOI_TN = 'tp hcm' AND KINH_PHI > 400.",
        expectedSql: `SELECT DISTINCT K.HOTEN_KTS, K.NAMS_KTS
FROM KTRUCSU K
JOIN THIETKE TK ON K.HOTEN_KTS = TK.HOTEN_KTS
JOIN CGTRINH C ON TK.STT_CTR = C.STT_CTR
WHERE K.NOI_TN = 'tp hcm' AND C.KINH_PHI > 400;`
      },
      {
        id: 'tp4-q11',
        number: 11,
        sessionId: 'tp4',
        section: 'Phần tự luyện',
        question: 'Tìm họ tên và chuyên môn của các công nhân tham gia các công trình do kiến trúc sư Lê Thanh Tùng thiết kế.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Kết nối CONGNHAN, THAMGIA, THIETKE theo HOTEN_CN và STT_CTR với TK.HOTEN_KTS = 'le thanh tung'.",
        expectedSql: `SELECT DISTINCT CN.HOTEN_CN, CN.CH_MON
FROM CONGNHAN CN
JOIN THAMGIA TG ON CN.HOTEN_CN = TG.HOTEN_CN
JOIN THIETKE TK ON TG.STT_CTR = TK.STT_CTR
WHERE TK.HOTEN_KTS = 'le thanh tung';`
      },
      {
        id: 'tp4-q12',
        number: 12,
        sessionId: 'tp4',
        section: 'Phần tự luyện',
        question: 'Cho biết tên công trình có kinh phí cao nhất.',
        kind: 'query',
        difficulty: 'Dễ',
        hint: 'Dùng truy vấn con WHERE KINH_PHI = (SELECT MAX(KINH_PHI) FROM CGTRINH).',
        expectedSql: `SELECT TEN_CTR FROM CGTRINH WHERE KINH_PHI = (SELECT MAX(KINH_PHI) FROM CGTRINH);`
      },
      {
        id: 'tp4-q13',
        number: 13,
        sessionId: 'tp4',
        section: 'Phần tự luyện',
        question: 'Cho biết họ tên kiến trúc sư trẻ tuổi nhất.',
        kind: 'query',
        difficulty: 'Dễ',
        hint: 'Trẻ tuổi nhất tương ứng với năm sinh lớn nhất: NAMS_KTS = (SELECT MAX(NAMS_KTS) FROM KTRUCSU).',
        expectedSql: `SELECT HOTEN_KTS FROM KTRUCSU WHERE NAMS_KTS = (SELECT MAX(NAMS_KTS) FROM KTRUCSU);`
      },
      {
        id: 'tp4-q14',
        number: 14,
        sessionId: 'tp4',
        section: 'Phần tự luyện',
        question: 'Tìm tổng kinh phí của các công trình theo từng chủ thầu.',
        kind: 'query',
        difficulty: 'Dễ',
        hint: 'GROUP BY TEN_THAU và tính SUM(KINH_PHI) trên bảng CGTRINH.',
        expectedSql: `SELECT TEN_THAU, SUM(KINH_PHI) AS TONG_KINH_PHI FROM CGTRINH GROUP BY TEN_THAU;`
      },
      {
        id: 'tp4-q15',
        number: 15,
        sessionId: 'tp4',
        section: 'Phần tự luyện',
        question: 'Tìm tên và địa chỉ những chủ thầu đã trúng thầu công trình có kinh phí thấp nhất.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: 'Kết nối CHUTHAU và CGTRINH, lọc KINH_PHI = (SELECT MIN(KINH_PHI) FROM CGTRINH).',
        expectedSql: `SELECT CT.TEN_THAU, CT.DCHI_THAU
FROM CHUTHAU CT
JOIN CGTRINH C ON CT.TEN_THAU = C.TEN_THAU
WHERE C.KINH_PHI = (SELECT MIN(KINH_PHI) FROM CGTRINH);`
      },
      {
        id: 'tp4-q16',
        number: 16,
        sessionId: 'tp4',
        section: 'Phần tự luyện',
        question: 'Cho biết họ tên các kiến trúc sư có tổng thù lao thiết kế các công trình lớn hơn 25 triệu.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: 'GROUP BY HOTEN_KTS trên bảng THIETKE và lọc HAVING SUM(THU_LAO) > 25.',
        expectedSql: `SELECT HOTEN_KTS
FROM THIETKE
GROUP BY HOTEN_KTS
HAVING SUM(THU_LAO) > 25;`
      },
      {
        id: 'tp4-q17',
        number: 17,
        sessionId: 'tp4',
        section: 'Phần tự luyện',
        question: 'Cho biết số lượng các kiến trúc sư có tổng thù lao thiết kế các công trình lớn hơn 25 triệu.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: 'Đếm COUNT(*) từ truy vấn con câu 16.',
        expectedSql: `SELECT COUNT(*) AS SO_KTS
FROM (
  SELECT HOTEN_KTS
  FROM THIETKE
  GROUP BY HOTEN_KTS
  HAVING SUM(THU_LAO) > 25
);`
      },
      {
        id: 'tp4-q18',
        number: 18,
        sessionId: 'tp4',
        section: 'Phần tự luyện',
        question: 'Tính số công trình mà mỗi kiến trúc sư đã thiết kế.',
        kind: 'query',
        difficulty: 'Dễ',
        hint: 'GROUP BY HOTEN_KTS và đếm COUNT(STT_CTR) trên bảng THIETKE.',
        expectedSql: `SELECT HOTEN_KTS, COUNT(STT_CTR) AS SO_CTR FROM THIETKE GROUP BY HOTEN_KTS;`
      },
      {
        id: 'tp4-q19',
        number: 19,
        sessionId: 'tp4',
        section: 'Phần tự luyện',
        question: 'Tính tổng số công nhân đã tham gia mỗi công trình.',
        kind: 'query',
        difficulty: 'Dễ',
        hint: 'GROUP BY STT_CTR và đếm COUNT(HOTEN_CN) trên bảng THAMGIA.',
        expectedSql: `SELECT STT_CTR, COUNT(HOTEN_CN) AS SO_CONG_NHAN FROM THAMGIA GROUP BY STT_CTR;`
      },
      {
        id: 'tp4-q20',
        number: 20,
        sessionId: 'tp4',
        section: 'Phần tự luyện',
        question: 'Tìm tên và địa chỉ công trình có tổng số công nhân tham gia nhiều nhất.',
        kind: 'query',
        difficulty: 'Khó',
        hint: 'Kết nối CGTRINH và THAMGIA, GROUP BY C.STT_CTR, C.TEN_CTR, C.DIACHI_CTR HAVING COUNT(*) = MAX của số công nhân theo từng công trình.',
        expectedSql: `SELECT C.TEN_CTR, C.DIACHI_CTR
FROM CGTRINH C
JOIN THAMGIA TG ON C.STT_CTR = TG.STT_CTR
GROUP BY C.STT_CTR, C.TEN_CTR, C.DIACHI_CTR
HAVING COUNT(*) = (
  SELECT MAX(sl) FROM (SELECT COUNT(*) AS sl FROM THAMGIA GROUP BY STT_CTR)
);`
      },
      {
        id: 'tp4-q21',
        number: 21,
        sessionId: 'tp4',
        section: 'Phần tự luyện',
        question: 'Cho biết tên các thành phố và kinh phí trung bình của các công trình của từng thành phố tương ứng.',
        kind: 'query',
        difficulty: 'Dễ',
        hint: 'GROUP BY TINH_THANH và tính AVG(KINH_PHI) trên bảng CGTRINH.',
        expectedSql: `SELECT TINH_THANH, AVG(KINH_PHI) AS KINH_PHI_TB FROM CGTRINH GROUP BY TINH_THANH;`
      },
      {
        id: 'tp4-q22',
        number: 22,
        sessionId: 'tp4',
        section: 'Phần có hướng dẫn',
        question: 'Cho biết tên và địa chỉ của các công trình mà công nhân Nguyễn Hồng Vân đang tham gia vào ngày 18/12/1994.',
        kind: 'query',
        difficulty: 'Khó',
        hint: "Ngày 18/12/1994 nằm giữa NGAY_TGIA và ngày kết thúc (date(NGAY_TGIA, '+' || SO_NGAY || ' days')).",
        expectedSql: `SELECT C.TEN_CTR, C.DIACHI_CTR
FROM CGTRINH C
JOIN THAMGIA TG ON C.STT_CTR = TG.STT_CTR
WHERE TG.HOTEN_CN = 'nguyen hong van'
  AND '1994-12-18' BETWEEN TG.NGAY_TGIA AND date(TG.NGAY_TGIA, '+' || TG.SO_NGAY || ' days');`,
        oracleNote: "Trên Oracle: WHERE TO_DATE('1994-12-18','YYYY-MM-DD') BETWEEN NGAY_TGIA AND NGAY_TGIA + SO_NGAY."
      },
      {
        id: 'tp4-q23',
        number: 23,
        sessionId: 'tp4',
        section: 'Phần có hướng dẫn',
        question: 'Cho biết họ tên kiến trúc sư vừa thiết kế các công trình do Phòng dịch vụ Sở Xây dựng thi công, vừa thiết kế các công trình do chủ thầu cty xây dựng số 6 thi công.',
        kind: 'query',
        difficulty: 'Khó',
        hint: "Dùng phép giao INTERSECT giữa tập KTS thiết kế cho 'phong dich vu so xd' và tập KTS thiết kế cho 'cty xd so 6'.",
        expectedSql: `SELECT TK.HOTEN_KTS
FROM CGTRINH C JOIN THIETKE TK ON C.STT_CTR = TK.STT_CTR
WHERE C.TEN_THAU = 'phong dich vu so xd'
INTERSECT
SELECT TK.HOTEN_KTS
FROM CGTRINH C JOIN THIETKE TK ON C.STT_CTR = TK.STT_CTR
WHERE C.TEN_THAU = 'cty xd so 6';`
      },
      {
        id: 'tp4-q24',
        number: 24,
        sessionId: 'tp4',
        section: 'Phần có hướng dẫn',
        question: 'Cho biết họ tên các công nhân có tham gia các công trình ở Cần Thơ nhưng không tham gia công trình ở Vĩnh Long.',
        kind: 'query',
        difficulty: 'Khó',
        hint: "Dùng phép trừ EXCEPT (Oracle là MINUS) giữa công nhân tham gia ở 'can tho' trừ đi công nhân tham gia ở 'vinh long'.",
        expectedSql: `SELECT TG.HOTEN_CN
FROM THAMGIA TG JOIN CGTRINH C ON TG.STT_CTR = C.STT_CTR
WHERE C.TINH_THANH = 'can tho'
EXCEPT
SELECT TG.HOTEN_CN
FROM THAMGIA TG JOIN CGTRINH C ON TG.STT_CTR = C.STT_CTR
WHERE C.TINH_THANH = 'vinh long';`,
        oracleNote: 'Trên Oracle dùng MINUS thay cho EXCEPT (hệ thống tự động chấp nhận cả MINUS và EXCEPT!).'
      },
      {
        id: 'tp4-q25',
        number: 25,
        sessionId: 'tp4',
        section: 'Phần có hướng dẫn',
        question: 'Cho biết tên của các chủ thầu đã thi công các công trình có kinh phí lớn hơn tất cả các công trình do chủ thầu Phòng dịch vụ sở xây dựng thi công.',
        kind: 'query',
        difficulty: 'Khó',
        hint: "Lớn hơn tất cả tương đương với KINH_PHI > (SELECT MAX(KINH_PHI) FROM CGTRINH WHERE TEN_THAU = 'phong dich vu so xd').",
        expectedSql: `SELECT DISTINCT TEN_THAU
FROM CGTRINH
WHERE KINH_PHI > (
  SELECT MAX(KINH_PHI)
  FROM CGTRINH
  WHERE TEN_THAU = 'phong dich vu so xd'
);`,
        oracleNote: "Trên Oracle có thể viết: WHERE KINH_PHI > ALL (SELECT KINH_PHI FROM CGTRINH WHERE TEN_THAU = 'phong dich vu so xd')."
      },
      {
        id: 'tp4-q26',
        number: 26,
        sessionId: 'tp4',
        section: 'Phần có hướng dẫn',
        question: 'Cho biết họ tên các kiến trúc sư có thù lao thiết kế cho một công trình nào đó dưới giá trị trung bình thù lao thiết kế của các KTS.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: 'Chọn DISTINCT HOTEN_KTS từ THIETKE WHERE THU_LAO < (SELECT AVG(THU_LAO) FROM THIETKE).',
        expectedSql: `SELECT DISTINCT HOTEN_KTS
FROM THIETKE
WHERE THU_LAO < (SELECT AVG(THU_LAO) FROM THIETKE);`
      },
      {
        id: 'tp4-q27',
        number: 27,
        sessionId: 'tp4',
        section: 'Phần có hướng dẫn',
        question: 'Cho biết họ tên các công nhân có tổng số ngày tham gia vào các công trình lớn hơn tổng số ngày tham gia của công nhân Nguyễn Hồng Vân.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "GROUP BY HOTEN_CN trên THAMGIA với HAVING SUM(SO_NGAY) > (SELECT SUM(SO_NGAY) FROM THAMGIA WHERE HOTEN_CN = 'nguyen hong van').",
        expectedSql: `SELECT HOTEN_CN
FROM THAMGIA
GROUP BY HOTEN_CN
HAVING SUM(SO_NGAY) > (
  SELECT SUM(SO_NGAY)
  FROM THAMGIA
  WHERE HOTEN_CN = 'nguyen hong van'
);`
      },
      {
        id: 'tp4-q28',
        number: 28,
        sessionId: 'tp4',
        section: 'Phần có hướng dẫn',
        question: 'Cho biết họ tên công nhân có tham gia tất cả các công trình.',
        kind: 'query',
        difficulty: 'Khó',
        hint: 'Phép chia: dùng GROUP BY HOTEN_CN HAVING COUNT(DISTINCT STT_CTR) = (SELECT COUNT(*) FROM CGTRINH) hoặc dùng NOT EXISTS + EXCEPT.',
        expectedSql: `SELECT HOTEN_CN
FROM THAMGIA
GROUP BY HOTEN_CN
HAVING COUNT(DISTINCT STT_CTR) = (SELECT COUNT(*) FROM CGTRINH);`
      },
      {
        id: 'tp4-q29',
        number: 29,
        sessionId: 'tp4',
        section: 'Phần có hướng dẫn',
        question: 'Cho biết họ tên các công nhân có tham gia tất cả các công trình mà công nhân Nguyễn Hồng Vân đã tham gia.',
        kind: 'query',
        difficulty: 'Khó',
        hint: "Dùng NOT EXISTS (tập công trình của 'nguyen hong van' EXCEPT tập công trình của công nhân đang xét).",
        expectedSql: `SELECT CN.HOTEN_CN
FROM CONGNHAN CN
WHERE NOT EXISTS (
  SELECT STT_CTR FROM THAMGIA WHERE HOTEN_CN = 'nguyen hong van'
  EXCEPT
  SELECT STT_CTR FROM THAMGIA TG WHERE TG.HOTEN_CN = CN.HOTEN_CN
);`,
        oracleNote: 'Trên Oracle dùng MINUS thay cho EXCEPT (hệ thống tự hỗ trợ cả 2!).'
      },
      {
        id: 'tp4-q30',
        number: 30,
        sessionId: 'tp4',
        section: 'Phần có hướng dẫn',
        question: 'Tìm các cặp tên của chủ thầu có trúng thầu các công trình tại cùng một thành phố.',
        kind: 'query',
        difficulty: 'Khó',
        hint: 'Tự kết nối (Self-Join) CGTRINH C1 và C2 theo cùng TINH_THANH và điều kiện C1.TEN_THAU < C2.TEN_THAU để tránh trùng cặp (a, b) và (b, a).',
        expectedSql: `SELECT DISTINCT C1.TEN_THAU AS THAU_1, C2.TEN_THAU AS THAU_2
FROM CGTRINH C1
JOIN CGTRINH C2 ON C1.TINH_THANH = C2.TINH_THANH
WHERE C1.TEN_THAU < C2.TEN_THAU;`
      },
      {
        id: 'tp4-q31',
        number: 31,
        sessionId: 'tp4',
        section: 'Phần có hướng dẫn',
        question: 'Tìm các cặp tên của các công nhân có làm việc chung với nhau trong ít nhất là hai công trình.',
        kind: 'query',
        difficulty: 'Khó',
        hint: 'Tự kết nối THAMGIA T1 và T2 theo cùng STT_CTR, T1.HOTEN_CN < T2.HOTEN_CN, rồi GROUP BY T1.HOTEN_CN, T2.HOTEN_CN HAVING COUNT(*) >= 2.',
        expectedSql: `SELECT T1.HOTEN_CN AS CN_1, T2.HOTEN_CN AS CN_2
FROM THAMGIA T1
JOIN THAMGIA T2 ON T1.STT_CTR = T2.STT_CTR
WHERE T1.HOTEN_CN < T2.HOTEN_CN
GROUP BY T1.HOTEN_CN, T2.HOTEN_CN
HAVING COUNT(*) >= 2;`
      }
    ]
  },

  // =========================================================================
  // BUỔI 5 (TP5): TỔNG HỢP TRUY VẤN - MẠNG MÁY TÍNH (25 CÂU: 1..14, 16..26)
  // =========================================================================
  {
    id: 'tp5',
    shortTitle: 'Buổi 5',
    title: 'Buổi 5: Tổng hợp SQL - Mạng Máy Tính & Phần Mềm',
    subtitle: 'CSDL Quản lý Mạng Máy Tính (6 bảng)',
    description:
      'Tổng hợp toàn diện 25 câu hỏi thực hành cuối khóa: nối chuỗi IP đầy đủ, ORDER BY, tập hợp INTERSECT/EXCEPT, so sánh ANY/ALL và phép chia quan hệ (máy cài tất cả phần mềm như p6).',
    topics: ['String Concat (||)', 'ORDER BY', 'GROUP BY', 'INTERSECT / EXCEPT', 'ANY / ALL', 'Phép chia'],
    accentColor: 'cyan',
    schemaText: `khuvuc (IP, tenKhuvuc, tang)
phong (MP, tenphong, somay, #IP)
loai (idloai, tenloai)
may (idMay, tenmay, #IP, ad, #idloai, #MP)
phanmem (idPM, tenPM, ngaymua, version, #idloai, gia)
caidat (id, #idMay, #idPM, ngaycai)`,
    relationshipDiagram: `khuvuc (IP) ──< phong (MP, #IP)
    │
    └──< may (idMay, #IP, #idloai, #MP) ──< caidat (id, #idMay, #idPM) >── phanmem (idPM, #idloai)
                       │                                                           │
                       └────────────────────> loai (idloai) <──────────────────────┘`,
    initSql: MT_TP5_SQL,
    questions: [
      {
        id: 'tp5-q1',
        number: 1,
        sessionId: 'tp5',
        question: 'Vẽ sơ đồ thông thương của các quan hệ trong CSDL Mạng Máy Tính.',
        kind: 'theory',
        difficulty: 'Dễ',
        hint: 'Xác định khóa ngoại giữa 6 bảng: khuvuc, phong, loai, may, phanmem, caidat.',
        expectedSql: `SELECT 'khuvuc(IP) -> phong(MP, IP) & may(idMay, IP, idloai, MP) -> caidat(idMay, idPM) <- phanmem(idPM, idloai) -> loai(idloai)' AS SO_DO;`,
        explanation:
          'Sơ đồ thông thương:\n• phong.IP -> khuvuc.IP\n• may.IP -> khuvuc.IP, may.MP -> phong.MP, may.idloai -> loai.idloai\n• phanmem.idloai -> loai.idloai\n• caidat.idMay -> may.idMay, caidat.idPM -> phanmem.idPM'
      },
      {
        id: 'tp5-q2',
        number: 2,
        sessionId: 'tp5',
        question: "Tìm loại của máy 'p8'.",
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Kết nối may và loai theo idloai với idMay = 'p8', chiếu idloai, tenloai.",
        expectedSql: `SELECT L.idloai, L.tenloai
FROM may M
JOIN loai L ON M.idloai = L.idloai
WHERE M.idMay = 'p8';`
      },
      {
        id: 'tp5-q3',
        number: 3,
        sessionId: 'tp5',
        question: "Tên của các phần mềm loại 'UNIX'.",
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Chọn tenPM từ phanmem với idloai = 'UNIX'.",
        expectedSql: `SELECT tenPM FROM phanmem WHERE idloai = 'UNIX';`
      },
      {
        id: 'tp5-q4',
        number: 4,
        sessionId: 'tp5',
        question: "Tên phòng, địa chỉ IP phòng, mã phòng của các máy loại 'UNIX' hoặc 'PCWS'.",
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Kết nối phong và may theo MP với M.idloai IN ('UNIX', 'PCWS'). Dùng DISTINCT.",
        expectedSql: `SELECT DISTINCT P.tenphong, P.IP, P.MP
FROM phong P
JOIN may M ON P.MP = M.MP
WHERE M.idloai IN ('UNIX', 'PCWS');`
      },
      {
        id: 'tp5-q5',
        number: 5,
        sessionId: 'tp5',
        question: "Tên phòng, địa chỉ IP phòng, mã phòng của các máy loại 'UNIX' hoặc 'PCWS' ở khu vực '130.120.80', sắp xếp kết quả tăng dần theo mã phòng.",
        kind: 'query',
        difficulty: 'Dễ',
        orderSensitive: true,
        hint: "Thêm điều kiện P.IP = '130.120.80' và ORDER BY P.MP ASC.",
        expectedSql: `SELECT DISTINCT P.tenphong, P.IP, P.MP
FROM phong P
JOIN may M ON P.MP = M.MP
WHERE M.idloai IN ('UNIX', 'PCWS') AND P.IP = '130.120.80'
ORDER BY P.MP ASC;`
      },
      {
        id: 'tp5-q6',
        number: 6,
        sessionId: 'tp5',
        question: "Tính số các phần mềm được cài đặt trên máy 'p6'.",
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Đếm COUNT(idPM) trên bảng caidat với idMay = 'p6'.",
        expectedSql: `SELECT COUNT(*) AS SO_PHAN_MEM FROM caidat WHERE idMay = 'p6';`
      },
      {
        id: 'tp5-q7',
        number: 7,
        sessionId: 'tp5',
        question: "Tính số các máy đã cài phần mềm 'log1'.",
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Đếm COUNT(DISTINCT idMay) trên bảng caidat với idPM = 'log1'.",
        expectedSql: `SELECT COUNT(DISTINCT idMay) AS SO_MAY FROM caidat WHERE idPM = 'log1';`
      },
      {
        id: 'tp5-q8',
        number: 8,
        sessionId: 'tp5',
        question: "Tên và địa chỉ IP đầy đủ (ví dụ: 130.120.80.1) của các máy loại 'TX'.",
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Dùng toán tử nối chuỗi ||: IP || '.' || ad AS IP_DAY_DU với idloai = 'TX'.",
        expectedSql: `SELECT tenmay, IP || '.' || ad AS IP_DAY_DU FROM may WHERE idloai = 'TX';`
      },
      {
        id: 'tp5-q9',
        number: 9,
        sessionId: 'tp5',
        question: 'Tính số phần mềm đã cài đặt trên mỗi máy.',
        kind: 'query',
        difficulty: 'Dễ',
        hint: 'GROUP BY idMay và đếm COUNT(idPM) trên bảng caidat.',
        expectedSql: `SELECT idMay, COUNT(idPM) AS SO_PM FROM caidat GROUP BY idMay;`
      },
      {
        id: 'tp5-q10',
        number: 10,
        sessionId: 'tp5',
        question: 'Tính số lần cài đặt của mỗi phần mềm.',
        kind: 'query',
        difficulty: 'Dễ',
        hint: 'GROUP BY idPM và đếm COUNT(*) trên bảng caidat.',
        expectedSql: `SELECT idPM, COUNT(*) AS SO_LAN_CAI FROM caidat GROUP BY idPM;`
      },
      {
        id: 'tp5-q11',
        number: 11,
        sessionId: 'tp5',
        question: "Giá trung bình của các phần mềm 'UNIX'.",
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Dùng AVG(gia) trên bảng phanmem với idloai = 'UNIX'.",
        expectedSql: `SELECT AVG(gia) AS GIA_TB FROM phanmem WHERE idloai = 'UNIX';`
      },
      {
        id: 'tp5-q12',
        number: 12,
        sessionId: 'tp5',
        question: 'Ngày mua phần mềm gần nhất.',
        kind: 'query',
        difficulty: 'Dễ',
        hint: 'Dùng MAX(ngaymua) trên bảng phanmem.',
        expectedSql: `SELECT MAX(ngaymua) AS NGAY_MUA_GAN_NHAT FROM phanmem;`
      },
      {
        id: 'tp5-q13',
        number: 13,
        sessionId: 'tp5',
        question: 'Số máy có ít nhất 2 phần mềm.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: 'Dùng truy vấn con GROUP BY idMay HAVING COUNT(idPM) >= 2 rồi đếm COUNT(*).',
        expectedSql: `SELECT COUNT(*) AS SO_MAY
FROM (
  SELECT idMay
  FROM caidat
  GROUP BY idMay
  HAVING COUNT(idPM) >= 2
);`
      },
      {
        id: 'tp5-q14',
        number: 14,
        sessionId: 'tp5',
        question: 'Tìm các loại không thuộc loại máy.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: 'Dùng idloai NOT IN (SELECT idloai FROM may) hoặc SELECT idloai FROM loai EXCEPT SELECT idloai FROM may.',
        expectedSql: `SELECT idloai FROM loai EXCEPT SELECT idloai FROM may;`,
        oracleNote: 'Trên Oracle dùng MINUS thay cho EXCEPT.'
      },
      {
        id: 'tp5-q16',
        number: 16,
        sessionId: 'tp5',
        question: 'Tìm các loại thuộc cả hai loại máy và loại phần mềm. (Đề gốc đánh số 16)',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: 'Dùng phép giao INTERSECT giữa SELECT idloai FROM may và SELECT idloai FROM phanmem.',
        expectedSql: `SELECT idloai FROM may INTERSECT SELECT idloai FROM phanmem;`
      },
      {
        id: 'tp5-q17',
        number: 17,
        sessionId: 'tp5',
        question: 'Tìm các loại máy không phải là loại phần mềm.',
        kind: 'query',
        difficulty: 'Trung bình',
        hint: 'Dùng phép trừ EXCEPT (MINUS) giữa SELECT idloai FROM may và SELECT idloai FROM phanmem.',
        expectedSql: `SELECT idloai FROM may EXCEPT SELECT idloai FROM phanmem;`,
        oracleNote: 'Trên Oracle dùng MINUS thay cho EXCEPT.'
      },
      {
        id: 'tp5-q18',
        number: 18,
        sessionId: 'tp5',
        question: "Địa chỉ IP đầy đủ của các máy cài phần mềm 'log6'.",
        kind: 'query',
        difficulty: 'Dễ',
        hint: "Kết nối may và caidat theo idMay với idPM = 'log6', chiếu M.IP || '.' || M.ad.",
        expectedSql: `SELECT M.IP || '.' || M.ad AS IP_DAY_DU
FROM may M
JOIN caidat C ON M.idMay = C.idMay
WHERE C.idPM = 'log6';`
      },
      {
        id: 'tp5-q19',
        number: 19,
        sessionId: 'tp5',
        question: "Địa chỉ IP đầy đủ của các máy cài phần mềm tên 'Oracle 8'.",
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Kết nối may, caidat, phanmem với tenPM = 'Oracle 8'.",
        expectedSql: `SELECT M.IP || '.' || M.ad AS IP_DAY_DU
FROM may M
JOIN caidat C ON M.idMay = C.idMay
JOIN phanmem PM ON C.idPM = PM.idPM
WHERE PM.tenPM = 'Oracle 8';`
      },
      {
        id: 'tp5-q20',
        number: 20,
        sessionId: 'tp5',
        question: "Tên của các khu vực có chính xác 3 máy loại 'TX'.",
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Kết nối khuvuc và may theo IP, lọc M.idloai = 'TX', GROUP BY K.IP, K.tenKhuvuc HAVING COUNT(*) = 3.",
        expectedSql: `SELECT K.tenKhuvuc
FROM khuvuc K
JOIN may M ON K.IP = M.IP
WHERE M.idloai = 'TX'
GROUP BY K.IP, K.tenKhuvuc
HAVING COUNT(*) = 3;`
      },
      {
        id: 'tp5-q21',
        number: 21,
        sessionId: 'tp5',
        question: "Tên phòng có ít nhất một máy cài phần mềm tên 'Oracle 6'.",
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Kết nối phong, may, caidat, phanmem với PM.tenPM = 'Oracle 6', chiếu DISTINCT P.tenphong.",
        expectedSql: `SELECT DISTINCT P.tenphong
FROM phong P
JOIN may M ON P.MP = M.MP
JOIN caidat C ON M.idMay = C.idMay
JOIN phanmem PM ON C.idPM = PM.idPM
WHERE PM.tenPM = 'Oracle 6';`
      },
      {
        id: 'tp5-q22',
        number: 22,
        sessionId: 'tp5',
        question: 'Tên phần mềm được mua gần nhất.',
        kind: 'query',
        difficulty: 'Dễ',
        hint: 'WHERE ngaymua = (SELECT MAX(ngaymua) FROM phanmem).',
        expectedSql: `SELECT tenPM FROM phanmem WHERE ngaymua = (SELECT MAX(ngaymua) FROM phanmem);`
      },
      {
        id: 'tp5-q23',
        number: 23,
        sessionId: 'tp5',
        question: "Tên của phần mềm 'PCNT' có giá lớn hơn bất kỳ giá của một phần mềm 'UNIX' nào.",
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Lớn hơn bất kỳ (> ANY) tương đương với lớn hơn giá trị nhỏ nhất: gia > (SELECT MIN(gia) FROM phanmem WHERE idloai = 'UNIX').",
        expectedSql: `SELECT tenPM
FROM phanmem
WHERE idloai = 'PCNT'
  AND gia > (SELECT MIN(gia) FROM phanmem WHERE idloai = 'UNIX');`,
        oracleNote: "Trên Oracle có thể viết: AND gia > ANY (SELECT gia FROM phanmem WHERE idloai = 'UNIX')."
      },
      {
        id: 'tp5-q24',
        number: 24,
        sessionId: 'tp5',
        question: "Tên của phần mềm 'UNIX' có giá lớn hơn tất cả các giá của các phần mềm 'PCNT'.",
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Lớn hơn tất cả (> ALL) tương đương với lớn hơn giá trị lớn nhất: gia > (SELECT MAX(gia) FROM phanmem WHERE idloai = 'PCNT').",
        expectedSql: `SELECT tenPM
FROM phanmem
WHERE idloai = 'UNIX'
  AND gia > (SELECT MAX(gia) FROM phanmem WHERE idloai = 'PCNT');`,
        oracleNote: "Trên Oracle có thể viết: AND gia > ALL (SELECT gia FROM phanmem WHERE idloai = 'PCNT')."
      },
      {
        id: 'tp5-q25',
        number: 25,
        sessionId: 'tp5',
        question: "Tên của máy có ít nhất một phần mềm chung với máy 'p6'.",
        kind: 'query',
        difficulty: 'Trung bình',
        hint: "Chọn DISTINCT M.tenmay từ may JOIN caidat WHERE C.idPM IN (SELECT idPM FROM caidat WHERE idMay = 'p6') AND M.idMay <> 'p6'.",
        expectedSql: `SELECT DISTINCT M.tenmay
FROM may M
JOIN caidat C ON M.idMay = C.idMay
WHERE C.idPM IN (SELECT idPM FROM caidat WHERE idMay = 'p6')
  AND M.idMay <> 'p6';`
      },
      {
        id: 'tp5-q26',
        number: 26,
        sessionId: 'tp5',
        question: "Tên của các máy có cài tất cả phần mềm như máy 'p6'.",
        kind: 'query',
        difficulty: 'Khó',
        hint: "Phép chia quan hệ: dùng NOT EXISTS (phần mềm của 'p6' EXCEPT phần mềm của máy đang xét), loại trừ chính máy 'p6'.",
        expectedSql: `SELECT M.tenmay
FROM may M
WHERE M.idMay <> 'p6'
  AND NOT EXISTS (
    SELECT idPM FROM caidat WHERE idMay = 'p6'
    EXCEPT
    SELECT idPM FROM caidat C WHERE C.idMay = M.idMay
  );`,
        oracleNote: 'Trên Oracle dùng MINUS thay cho EXCEPT (hệ thống hỗ trợ cả 2!).'
      }
    ]
  }
];

export function getLabSessionById(id: string): LabSession | undefined {
  return LAB_SESSIONS.find(s => s.id === id);
}

export function getAllLabQuestions() {
  return LAB_SESSIONS.flatMap(s => s.questions);
}
