import { getSqlEngine } from './sqlite';
import { QueryResult, TableSchema, ColumnInfo } from '../types';
import { LabQuestion, LabSession, LabSessionId } from '../types/lab';

export interface LabEvaluationResult {
  isCorrect: boolean;
  userResult: QueryResult | null;
  expectedResult: QueryResult | null;
  feedback: string;
  normalizedSql?: string;
  wasOracleNormalized?: boolean;
  dmlMessage?: string;
}

/**
 * Chuyển đổi nhẹ các cú pháp Oracle SQL phổ biến sang SQLite tương đương
 * để sinh viên quen viết Oracle SQL (MINUS, EXTRACT, NVL, SYSDATE) vẫn chạy mượt.
 */
export function normalizeOracleToSqlite(sql: string): { sql: string; converted: boolean } {
  let out = sql.trim();
  const original = out;

  // MINUS -> EXCEPT (chỉ thay từ khóa đứng độc lập)
  out = out.replace(/\bMINUS\b/gi, 'EXCEPT');

  // EXTRACT(YEAR FROM col) -> CAST(strftime('%Y', col) AS INTEGER)
  out = out.replace(
    /\bEXTRACT\s*\(\s*YEAR\s+FROM\s+([^)]+)\)/gi,
    "CAST(strftime('%Y', $1) AS INTEGER)"
  );

  // EXTRACT(MONTH FROM col) -> CAST(strftime('%m', col) AS INTEGER)
  out = out.replace(
    /\bEXTRACT\s*\(\s*MONTH\s+FROM\s+([^)]+)\)/gi,
    "CAST(strftime('%m', $1) AS INTEGER)"
  );

  // EXTRACT(DAY FROM col) -> CAST(strftime('%d', col) AS INTEGER)
  out = out.replace(
    /\bEXTRACT\s*\(\s*DAY\s+FROM\s+([^)]+)\)/gi,
    "CAST(strftime('%d', $1) AS INTEGER)"
  );

  // NVL(a, b) -> COALESCE(a, b)
  out = out.replace(/\bNVL\s*\(/gi, 'COALESCE(');

  // SYSDATE -> CURRENT_DATE
  out = out.replace(/\bSYSDATE\b/gi, 'CURRENT_DATE');

  // TO_DATE('YYYY-MM-DD', 'YYYY-MM-DD') -> 'YYYY-MM-DD'
  out = out.replace(
    /\bTO_DATE\s*\(\s*'(\d{4}-\d{2}-\d{2})'\s*,\s*'[^']+'\s*\)/gi,
    "'$1'"
  );

  return { sql: out, converted: out !== original };
}

function normalizeCell(val: any): string {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') {
    // Làm tròn nhẹ tránh sai số dấu phẩy động kiểu 6.0000000001
    return Number.isInteger(val) ? String(val) : String(Math.round(val * 10000) / 10000);
  }
  return String(val).trim();
}

export function compareQueryResults(
  userRes: QueryResult,
  expectedRes: QueryResult,
  orderSensitive = false
): { isMatch: boolean; reason?: string } {
  if (userRes.error) {
    return { isMatch: false, reason: `Lỗi SQL: ${userRes.error}` };
  }
  if (expectedRes.error) {
    return { isMatch: false, reason: `Lỗi đáp án hệ thống: ${expectedRes.error}` };
  }
  if (userRes.columns.length !== expectedRes.columns.length) {
    return {
      isMatch: false,
      reason: `Số cột chưa khớp: truy vấn của bạn trả về ${userRes.columns.length} cột (${userRes.columns.join(', ')}), trong khi đáp án chuẩn cần ${expectedRes.columns.length} cột (${expectedRes.columns.join(', ')}).`
    };
  }
  if (userRes.rowCount !== expectedRes.rowCount) {
    return {
      isMatch: false,
      reason: `Số dòng kết quả chưa khớp: bạn ra ${userRes.rowCount} dòng, đáp án chuẩn có ${expectedRes.rowCount} dòng. Kiểm tra lại điều kiện WHERE, JOIN hoặc DISTINCT.`
    };
  }

  const userRows = userRes.values.map(r => JSON.stringify(r.map(normalizeCell)));
  const expectedRows = expectedRes.values.map(r => JSON.stringify(r.map(normalizeCell)));

  if (orderSensitive) {
    const exact = userRows.every((r, i) => r === expectedRows[i]);
    if (!exact) {
      return {
        isMatch: false,
        reason: 'Dữ liệu hoặc thứ tự sắp xếp (ORDER BY) chưa trùng khớp với yêu cầu đề bài.'
      };
    }
    return { isMatch: true };
  }

  const sortedUser = [...userRows].sort();
  const sortedExpected = [...expectedRows].sort();
  const isEqual = sortedUser.every((r, i) => r === sortedExpected[i]);
  if (!isEqual) {
    return {
      isMatch: false,
      reason: 'Số dòng và số cột đã khớp, nhưng giá trị dữ liệu trong các dòng chưa trùng khớp với đáp án chuẩn. Kiểm tra lại cột chiếu hoặc điều kiện lọc.'
    };
  }

  return { isMatch: true };
}

/**
 * Thực thi 1 câu SQL trên bản sao sạch của CSDL buổi học (chỉ chạy thử, không chấm)
 */
export async function runLabSqlOnly(initSql: string, rawUserSql: string): Promise<{
  result: QueryResult;
  wasOracleNormalized: boolean;
  normalizedSql: string;
}> {
  const sqlEngine = await getSqlEngine();
  const db = new sqlEngine.Database();
  const { sql, converted } = normalizeOracleToSqlite(rawUserSql);
  const start = performance.now();

  try {
    db.run(initSql);
    const execRes = db.exec(sql);
    const ms = Math.round((performance.now() - start) * 100) / 100;

    if (!execRes || execRes.length === 0) {
      return {
        wasOracleNormalized: converted,
        normalizedSql: sql,
        result: {
          columns: [],
          values: [],
          rowCount: 0,
          executionTimeMs: ms,
          sqlQuery: sql
        }
      };
    }

    const last = execRes[execRes.length - 1];
    return {
      wasOracleNormalized: converted,
      normalizedSql: sql,
      result: {
        columns: last.columns,
        values: last.values,
        rowCount: last.values.length,
        executionTimeMs: ms,
        sqlQuery: sql
      }
    };
  } catch (err: any) {
    const ms = Math.round((performance.now() - start) * 100) / 100;
    return {
      wasOracleNormalized: converted,
      normalizedSql: sql,
      result: {
        columns: [],
        values: [],
        rowCount: 0,
        executionTimeMs: ms,
        sqlQuery: sql,
        error: err?.message || String(err)
      }
    };
  } finally {
    db.close();
  }
}

/**
 * Chấm điểm một câu hỏi thực hành (chạy độc lập trên bản sao sạch của CSDL buổi học)
 */
export async function evaluateLabQuestion(
  question: LabQuestion,
  rawUserSql: string,
  initSql: string
): Promise<LabEvaluationResult> {
  if (!rawUserSql.trim()) {
    return {
      isCorrect: false,
      userResult: null,
      expectedResult: null,
      feedback: 'Vui lòng nhập câu lệnh SQL trước khi chấm điểm.'
    };
  }

  const sqlEngine = await getSqlEngine();
  const { sql: normalizedUserSql, converted } = normalizeOracleToSqlite(rawUserSql);

  // 1. Câu hỏi DML / DDL (Buổi 1)
  if (question.kind === 'dml') {
    const userDb = new sqlEngine.Database();
    const expDb = new sqlEngine.Database();
    try {
      userDb.run(initSql);
      expDb.run(initSql);

      if (question.expectError) {
        // Kỳ vọng lệnh của người dùng bị SQLite từ chối do vi phạm ràng buộc
        let userErr = '';
        try {
          userDb.run(normalizedUserSql);
        } catch (e: any) {
          userErr = e?.message || String(e);
        }

        if (userErr) {
          const isConstraintErr =
            /FOREIGN KEY|CHECK|UNIQUE|PRIMARY KEY|constraint/i.test(userErr);
          if (isConstraintErr) {
            return {
              isCorrect: true,
              userResult: null,
              expectedResult: null,
              normalizedSql: normalizedUserSql,
              wasOracleNormalized: converted,
              dmlMessage: `SQLite đã chặn thao tác đúng như dự kiến: ${userErr}`,
              feedback: `Chính xác! Câu lệnh của bạn đã kích hoạt đúng ràng buộc toàn vẹn (${userErr}). ${question.explanation || ''}`
            };
          }
          return {
            isCorrect: false,
            userResult: null,
            expectedResult: null,
            normalizedSql: normalizedUserSql,
            wasOracleNormalized: converted,
            feedback: `Câu lệnh gặp lỗi cú pháp/tên bảng thay vì lỗi ràng buộc toàn vẹn: ${userErr}`
          };
        } else {
          return {
            isCorrect: false,
            userResult: null,
            expectedResult: null,
            normalizedSql: normalizedUserSql,
            wasOracleNormalized: converted,
            feedback:
              'Thao tác vừa rồi đã chạy thành công nhưng đề bài yêu cầu thử thao tác vi phạm ràng buộc! Kiểm tra lại đúng giá trị dữ liệu trong đề bài.'
          };
        }
      }

      // DML thay đổi trạng thái CSDL (DELETE K002, UPDATE PT000001, ALTER TABLE, CREATE/INSERT HOCVIEN_NAM, DROP HOCVIEN_NAM)
      try {
        userDb.run(normalizedUserSql);
      } catch (e: any) {
        return {
          isCorrect: false,
          userResult: null,
          expectedResult: null,
          normalizedSql: normalizedUserSql,
          wasOracleNormalized: converted,
          feedback: `Lỗi thực thi SQL: ${e?.message || e}`
        };
      }

      expDb.run(question.expectedSql);

      if (question.dmlCheckSql) {
        const uExec = userDb.exec(question.dmlCheckSql);
        const eExec = expDb.exec(question.dmlCheckSql);
        const userResult: QueryResult = uExec.length
          ? {
              columns: uExec[0].columns,
              values: uExec[0].values,
              rowCount: uExec[0].values.length,
              executionTimeMs: 0,
              sqlQuery: question.dmlCheckSql
            }
          : { columns: [], values: [], rowCount: 0, executionTimeMs: 0, sqlQuery: question.dmlCheckSql };
        const expectedResult: QueryResult = eExec.length
          ? {
              columns: eExec[0].columns,
              values: eExec[0].values,
              rowCount: eExec[0].values.length,
              executionTimeMs: 0,
              sqlQuery: question.dmlCheckSql
            }
          : { columns: [], values: [], rowCount: 0, executionTimeMs: 0, sqlQuery: question.dmlCheckSql };

        const cmp = compareQueryResults(userResult, expectedResult, false);
        return {
          isCorrect: cmp.isMatch,
          userResult,
          expectedResult,
          normalizedSql: normalizedUserSql,
          wasOracleNormalized: converted,
          dmlMessage: cmp.isMatch
            ? 'Trạng thái bảng sau khi thực thi DDL/DML khớp 100% với đáp án chuẩn!'
            : 'Trạng thái bảng sau khi thực thi chưa khớp với yêu cầu đề bài.',
          feedback: cmp.isMatch
            ? `Chính xác! Thao tác DDL/DML đã cập nhật CSDL đúng yêu cầu. ${question.explanation || ''}`
            : cmp.reason || 'Kết quả sau khi cập nhật bảng chưa khớp với đáp án chuẩn.'
        };
      }

      return {
        isCorrect: true,
        userResult: null,
        expectedResult: null,
        normalizedSql: normalizedUserSql,
        wasOracleNormalized: converted,
        feedback: 'Thực thi câu lệnh DDL/DML thành công!'
      };
    } finally {
      userDb.close();
      expDb.close();
    }
  }

  // 2. Câu hỏi truy vấn SELECT chuẩn (query / theory)
  const db = new sqlEngine.Database();
  try {
    db.run(initSql);

    const startUser = performance.now();
    let userResult: QueryResult;
    try {
      const res = db.exec(normalizedUserSql);
      const ms = Math.round((performance.now() - startUser) * 100) / 100;
      if (!res || res.length === 0) {
        userResult = { columns: [], values: [], rowCount: 0, executionTimeMs: ms, sqlQuery: normalizedUserSql };
      } else {
        const last = res[res.length - 1];
        userResult = {
          columns: last.columns,
          values: last.values,
          rowCount: last.values.length,
          executionTimeMs: ms,
          sqlQuery: normalizedUserSql
        };
      }
    } catch (e: any) {
      userResult = {
        columns: [],
        values: [],
        rowCount: 0,
        executionTimeMs: Math.round((performance.now() - startUser) * 100) / 100,
        sqlQuery: normalizedUserSql,
        error: e?.message || String(e)
      };
    }

    const startExp = performance.now();
    let expectedResult: QueryResult;
    try {
      const res = db.exec(question.expectedSql);
      const ms = Math.round((performance.now() - startExp) * 100) / 100;
      if (!res || res.length === 0) {
        expectedResult = { columns: [], values: [], rowCount: 0, executionTimeMs: ms, sqlQuery: question.expectedSql };
      } else {
        const last = res[res.length - 1];
        expectedResult = {
          columns: last.columns,
          values: last.values,
          rowCount: last.values.length,
          executionTimeMs: ms,
          sqlQuery: question.expectedSql
        };
      }
    } catch (e: any) {
      expectedResult = {
        columns: [],
        values: [],
        rowCount: 0,
        executionTimeMs: 0,
        sqlQuery: question.expectedSql,
        error: e?.message || String(e)
      };
    }

    if (userResult.error) {
      return {
        isCorrect: false,
        userResult,
        expectedResult,
        normalizedSql: normalizedUserSql,
        wasOracleNormalized: converted,
        feedback: `Lỗi cú pháp / thực thi SQLite: ${userResult.error}. Hãy kiểm tra lại tên bảng, tên cột và dấu nháy.`
      };
    }

    const cmp = compareQueryResults(userResult, expectedResult, !!question.orderSensitive);
    return {
      isCorrect: cmp.isMatch,
      userResult,
      expectedResult,
      normalizedSql: normalizedUserSql,
      wasOracleNormalized: converted,
      feedback: cmp.isMatch
        ? `Xuất sắc! Truy vấn SQL của bạn trả về đúng ${userResult.rowCount} dòng và khớp 100% với đáp án chuẩn.`
        : cmp.reason || 'Kết quả chưa khớp với đáp án chuẩn.'
    };
  } finally {
    db.close();
  }
}

/**
 * Lấy danh sách bảng và dữ liệu mẫu của 1 buổi học (để hiển thị trong Schema & Data Preview)
 */
export async function inspectSessionDatabase(initSql: string): Promise<{
  tables: TableSchema[];
  tablePreviews: Record<string, QueryResult>;
}> {
  const sqlEngine = await getSqlEngine();
  const db = new sqlEngine.Database();
  try {
    db.run(initSql);
    const namesRes = db.exec(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;"
    );
    const tableNames = namesRes.length ? namesRes[0].values.map(r => String(r[0])) : [];
    const tables: TableSchema[] = [];
    const tablePreviews: Record<string, QueryResult> = {};

    for (const tableName of tableNames) {
      const infoRes = db.exec(`PRAGMA table_info("${tableName}");`);
      const columns: ColumnInfo[] = [];
      if (infoRes.length) {
        for (const row of infoRes[0].values) {
          columns.push({
            name: String(row[1]),
            type: String(row[2] || 'TEXT'),
            isPrimaryKey: Number(row[5]) > 0
          });
        }
      }
      tables.push({ tableName, columns });

      const dataRes = db.exec(`SELECT * FROM "${tableName}" LIMIT 50;`);
      tablePreviews[tableName] = dataRes.length
        ? {
            columns: dataRes[0].columns,
            values: dataRes[0].values,
            rowCount: dataRes[0].values.length,
            executionTimeMs: 0,
            sqlQuery: `SELECT * FROM "${tableName}" LIMIT 50;`
          }
        : {
            columns: columns.map(c => c.name),
            values: [],
            rowCount: 0,
            executionTimeMs: 0,
            sqlQuery: `SELECT * FROM "${tableName}" LIMIT 50;`
          };
    }

    return { tables, tablePreviews };
  } finally {
    db.close();
  }
}

/**
 * Xáo trộn mảng theo thuật toán Fisher-Yates
 */
function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Tạo bộ đề tổng hợp 10 câu hỏi thực hành trải đều qua các buổi đã chọn.
 * Chỉ lấy các câu hỏi thực hành viết SQL thực tế (loại trừ câu vẽ sơ đồ/lý thuyết thuần và câu SELECT * xem bảng đơn thuần).
 */
export function generateComprehensiveExam(
  sessions: LabSession[],
  selectedSessionIds?: LabSessionId[],
  count = 10
): LabQuestion[] {
  const activeSessions =
    selectedSessionIds && selectedSessionIds.length > 0
      ? sessions.filter(s => selectedSessionIds.includes(s.id))
      : sessions;

  // Lọc các câu hỏi SQL thực chiến chất lượng cao (loại theory và câu 1 xem bảng thuần)
  const poolsBySession = activeSessions
    .map(s => ({
      sessionId: s.id,
      questions: shuffle(
        s.questions.filter(
          q =>
            q.kind !== 'theory' &&
            !(q.sessionId === 'tp1' && q.number === 2) &&
            !(q.sessionId === 'tp2' && q.number === 1) &&
            !(q.sessionId === 'tp3' && q.number === 1) &&
            !(q.sessionId === 'tp4' && q.number === 2)
        )
      )
    }))
    .filter(p => p.questions.length > 0);

  if (poolsBySession.length === 0) return [];

  const picked: LabQuestion[] = [];
  const pickedIds = new Set<string>();

  // Lấy vòng tròn (round-robin) để đảm bảo phân bổ đều giữa các buổi học!
  let round = 0;
  while (picked.length < count) {
    let addedInRound = false;
    for (const pool of poolsBySession) {
      if (picked.length >= count) break;
      const candidate = pool.questions[round];
      if (candidate && !pickedIds.has(candidate.id)) {
        picked.push(candidate);
        pickedIds.add(candidate.id);
        addedInRound = true;
      }
    }
    if (!addedInRound) break;
    round++;
  }

  return shuffle(picked);
}
