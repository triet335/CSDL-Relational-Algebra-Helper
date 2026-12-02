import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Eye,
  EyeOff,
  Database,
  Table as TableIcon,
  Network,
  Copy,
  Terminal,
  Loader2,
  ChevronDown,
  ChevronUp,
  Info,
  Check,
  RotateCcw
} from 'lucide-react';
import { LabQuestion, LabSession } from '../types/lab';
import { TableSchema, QueryResult } from '../types';
import {
  LabEvaluationResult,
  evaluateLabQuestion,
  runLabSqlOnly,
  inspectSessionDatabase
} from '../lib/labEvaluator';

interface LabSqlWorkspaceProps {
  session: LabSession;
  question: LabQuestion;
  sqlValue: string;
  onSqlChange: (val: string) => void;
  /** Nếu true (Chế độ Thi thử chưa nộp bài), ẩn nút Xem đáp án chuẩn */
  hideAnswer?: boolean;
  /** Kết quả chấm điểm đã lưu (dùng trong Exam mode sau khi nộp hoặc khi quay lại câu) */
  externalEval?: LabEvaluationResult | null;
  onEvaluated?: (result: LabEvaluationResult) => void;
  /** Callback đánh dấu đã hoàn thành (cho câu lý thuyết / sơ đồ) */
  isCompleted?: boolean;
  onToggleTheoryCompleted?: () => void;
}

const SQL_SNIPPETS = [
  'SELECT ',
  'DISTINCT ',
  'FROM ',
  'JOIN  ON ',
  'LEFT JOIN  ON ',
  'WHERE ',
  'AND ',
  'LIKE ',
  'BETWEEN ',
  'IN ()',
  'GROUP BY ',
  'HAVING ',
  'ORDER BY ',
  'INTERSECT\n',
  'EXCEPT\n',
  'NOT EXISTS ()',
  'COUNT(*)',
  'SUM()',
  'AVG()',
  'MAX()',
  'MIN()'
];

const ResultMiniTable: React.FC<{ title: string; result: QueryResult; accent?: 'emerald' | 'slate' }> = ({
  title,
  result,
  accent = 'slate'
}) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs flex flex-col">
      <div
        className={`px-3 py-2 border-b text-xs font-semibold flex items-center justify-between ${
          accent === 'emerald'
            ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
            : 'bg-slate-50 border-slate-200 text-slate-700'
        }`}
      >
        <span>
          {title} ({result.rowCount} dòng)
        </span>
        <span className="font-mono text-[10px] text-slate-500 truncate max-w-[55%]">
          {result.columns.join(', ')}
        </span>
      </div>
      {result.error ? (
        <div className="p-3 text-xs text-rose-600 font-mono bg-rose-50/50">{result.error}</div>
      ) : result.rowCount === 0 ? (
        <div className="p-4 text-xs text-slate-400 text-center italic">Không có dòng dữ liệu nào được trả về.</div>
      ) : (
        <div className="overflow-x-auto max-h-56">
          <table className="w-full text-[11px] text-left border-collapse">
            <thead className="bg-slate-50 sticky top-0 border-b border-slate-200 text-slate-600 font-semibold">
              <tr>
                {result.columns.map((c, idx) => (
                  <th key={idx} className="px-2.5 py-1.5 whitespace-nowrap">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.values.slice(0, 50).map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-50/80">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-2.5 py-1.5 whitespace-nowrap text-slate-700 font-mono">
                      {cell === null ? <span className="text-slate-400 italic">NULL</span> : String(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {result.rowCount > 50 && (
            <div className="px-3 py-1.5 text-[10px] text-slate-500 bg-slate-50 border-t border-slate-100 text-center">
              Hiển thị 50 / {result.rowCount} dòng đầu tiên
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const LabSqlWorkspace: React.FC<LabSqlWorkspaceProps> = ({
  session,
  question,
  sqlValue,
  onSqlChange,
  hideAnswer = false,
  externalEval,
  onEvaluated,
  isCompleted,
  onToggleTheoryCompleted
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [isRunning, setIsRunning] = useState(false);
  const [evalResult, setEvalResult] = useState<LabEvaluationResult | null>(externalEval || null);
  const [runOnlyResult, setRunOnlyResult] = useState<QueryResult | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Schema & Table Data Explorer
  const [inspectorTab, setInspectorTab] = useState<'none' | 'schema' | 'data' | 'diagram'>('none');
  const [dbTables, setDbTables] = useState<TableSchema[]>([]);
  const [tablePreviews, setTablePreviews] = useState<Record<string, QueryResult>>({});
  const [activePreviewTable, setActivePreviewTable] = useState<string>('');
  const [loadingDb, setLoadingDb] = useState(false);

  // Sync external eval & reset transient UI when question changes
  useEffect(() => {
    setEvalResult(externalEval || null);
    setRunOnlyResult(null);
    setShowHint(false);
    setShowAnswer(false);
  }, [question.id]);

  useEffect(() => {
    if (externalEval !== undefined) {
      setEvalResult(externalEval);
    }
  }, [externalEval]);

  // Load schema & data preview when session changes
  useEffect(() => {
    let cancelled = false;
    setLoadingDb(true);
    inspectSessionDatabase(session.initSql)
      .then(({ tables, tablePreviews: previews }) => {
        if (cancelled) return;
        setDbTables(tables);
        setTablePreviews(previews);
        if (tables.length > 0) {
          setActivePreviewTable(tables[0].tableName);
        }
      })
      .catch(err => console.error('Lỗi nạp preview CSDL buổi học:', err))
      .finally(() => {
        if (!cancelled) setLoadingDb(false);
      });
    return () => {
      cancelled = true;
    };
  }, [session.id]);

  const insertAtCursor = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      onSqlChange(sqlValue + snippet);
      return;
    }
    const start = el.selectionStart ?? sqlValue.length;
    const end = el.selectionEnd ?? sqlValue.length;
    const next = sqlValue.slice(0, start) + snippet + sqlValue.slice(end);
    onSqlChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleGrade = async () => {
    if (!sqlValue.trim()) return;
    setIsRunning(true);
    setRunOnlyResult(null);
    try {
      const res = await evaluateLabQuestion(question, sqlValue, session.initSql);
      setEvalResult(res);
      onEvaluated?.(res);
    } finally {
      setIsRunning(false);
    }
  };

  const handleRunOnly = async () => {
    if (!sqlValue.trim()) return;
    setIsRunning(true);
    try {
      const { result } = await runLabSqlOnly(session.initSql, sqlValue);
      setRunOnlyResult(result);
    } finally {
      setIsRunning(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (hideAnswer) {
        handleRunOnly();
      } else {
        handleGrade();
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Question Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">
              {session.shortTitle} • Câu {question.number}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                question.difficulty === 'Dễ'
                  ? 'bg-emerald-100 text-emerald-700'
                  : question.difficulty === 'Trung bình'
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-rose-100 text-rose-700'
              }`}
            >
              {question.difficulty}
            </span>
            {question.section && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600">
                {question.section}
              </span>
            )}
            {question.kind === 'dml' && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-purple-100 text-purple-700">
                DDL / DML &amp; Ràng buộc
              </span>
            )}
            {question.kind === 'theory' && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-100 text-sky-700">
                Lý thuyết / Sơ đồ
              </span>
            )}
          </div>

          <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
            <Database className="w-3.5 h-3.5 text-indigo-500" />
            {session.subtitle}
          </span>
        </div>

        <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
          {question.question}
        </h3>

        {question.oracleNote && (
          <div className="flex items-start gap-2 text-xs text-sky-800 bg-sky-50 border border-sky-200/70 rounded-xl px-3 py-2">
            <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
            <span>{question.oracleNote}</span>
          </div>
        )}

        {/* Action toggles: Inspector + Hint + Answer */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setInspectorTab(inspectorTab === 'schema' ? 'none' : 'schema')}
            className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-colors ${
              inspectorTab === 'schema'
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Lược đồ ({dbTables.length} bảng)</span>
          </button>

          <button
            type="button"
            onClick={() => setInspectorTab(inspectorTab === 'data' ? 'none' : 'data')}
            className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-colors ${
              inspectorTab === 'data'
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            <TableIcon className="w-3.5 h-3.5" />
            <span>Xem dữ liệu bảng</span>
          </button>

          <button
            type="button"
            onClick={() => setInspectorTab(inspectorTab === 'diagram' ? 'none' : 'diagram')}
            className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-colors ${
              inspectorTab === 'diagram'
                ? 'bg-amber-600 text-white border-amber-600'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            <span>Sơ đồ liên thông</span>
          </button>

          <div className="flex-1" />

          {!hideAnswer && (
            <>
              <button
                type="button"
                onClick={() => setShowHint(!showHint)}
                className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 px-2.5 py-1.5 rounded-lg border border-amber-200/80 transition-colors"
              >
                <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                <span>{showHint ? 'Ẩn gợi ý' : 'Gợi ý'}</span>
                {showHint ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>

              <button
                type="button"
                onClick={() => setShowAnswer(!showAnswer)}
                className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1.5 rounded-lg border border-indigo-200/80 transition-colors"
              >
                {showAnswer ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showAnswer ? 'Ẩn đáp án' : 'Đáp án chuẩn'}</span>
              </button>
            </>
          )}
        </div>

        {/* Collapsible DB Inspector */}
        {inspectorTab !== 'none' && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3">
            {inspectorTab === 'schema' && (
              <div className="space-y-2">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Bấm vào tên bảng hoặc cột để chèn nhanh vào ô SQL
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {dbTables.map(t => (
                    <div key={t.tableName} className="bg-white rounded-lg border border-slate-200 p-2.5">
                      <button
                        type="button"
                        onClick={() => insertAtCursor(t.tableName)}
                        className="text-xs font-bold text-indigo-700 hover:underline font-mono mb-1.5 block"
                      >
                        {t.tableName}
                      </button>
                      <div className="flex flex-wrap gap-1">
                        {t.columns.map(c => (
                          <button
                            key={c.name}
                            type="button"
                            onClick={() => insertAtCursor(c.name)}
                            className={`text-[11px] font-mono px-1.5 py-0.5 rounded border transition-colors ${
                              c.isPrimaryKey
                                ? 'bg-amber-50 border-amber-200 text-amber-800 font-semibold hover:bg-amber-100'
                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-indigo-50 hover:border-indigo-200'
                            }`}
                          >
                            {c.isPrimaryKey ? '🔑 ' : ''}
                            {c.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {inspectorTab === 'data' && (
              <div className="space-y-2.5">
                {loadingDb ? (
                  <div className="flex items-center gap-2 text-xs text-slate-500 py-4 justify-center">
                    <Loader2 className="w-4 h-4 animate-spin" /> Đang tải dữ liệu bảng...
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap gap-1.5">
                      {dbTables.map(t => (
                        <button
                          key={t.tableName}
                          type="button"
                          onClick={() => setActivePreviewTable(t.tableName)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold border transition-all ${
                            activePreviewTable === t.tableName
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
                          }`}
                        >
                          {t.tableName} ({tablePreviews[t.tableName]?.rowCount ?? 0})
                        </button>
                      ))}
                    </div>
                    {activePreviewTable && tablePreviews[activePreviewTable] && (
                      <ResultMiniTable
                        title={`Bảng ${activePreviewTable}`}
                        result={tablePreviews[activePreviewTable]}
                      />
                    )}
                  </>
                )}
              </div>
            )}

            {inspectorTab === 'diagram' && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-700">
                  Sơ đồ liên thông (Khóa chính &amp; Khóa ngoại) — {session.subtitle}
                </div>
                <pre className="bg-slate-900 text-emerald-300 font-mono text-xs p-3.5 rounded-xl overflow-x-auto leading-relaxed">
                  {session.relationshipDiagram}
                </pre>
              </div>
            )}
          </div>
        )}

        {/* Hint */}
        {!hideAnswer && showHint && (
          <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl text-xs text-amber-900 leading-relaxed">
            <strong>Gợi ý:</strong> {question.hint}
          </div>
        )}

        {/* Expected Answer */}
        {!hideAnswer && showAnswer && (
          <div className="p-4 bg-slate-900 text-white rounded-xl border border-slate-700 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-400">Đáp án SQL chuẩn tham khảo:</span>
              <button
                type="button"
                onClick={() => onSqlChange(question.expectedSql)}
                className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 font-semibold transition-colors"
              >
                <Copy className="w-3 h-3" />
                <span>Chép vào ô SQL</span>
              </button>
            </div>
            <pre className="font-mono text-emerald-300 bg-slate-950 p-3 rounded-lg overflow-x-auto whitespace-pre-wrap leading-relaxed">
              {question.expectedSql}
            </pre>
            {question.explanation && (
              <div className="text-slate-300 bg-slate-800/80 p-3 rounded-lg whitespace-pre-wrap leading-relaxed">
                <strong className="text-amber-300">Giải thích:</strong> {question.explanation}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Theory / Diagram Completion Card OR SQL Editor */}
      {question.kind === 'theory' ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Network className="w-4 h-4 text-sky-600" />
              <span>Nội dung thực hành &amp; Sơ đồ tham khảo</span>
            </h4>
            {onToggleTheoryCompleted && (
              <button
                type="button"
                onClick={onToggleTheoryCompleted}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  isCompleted
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>{isCompleted ? 'Đã hoàn thành câu này' : 'Đánh dấu đã hiểu & Hoàn thành'}</span>
              </button>
            )}
          </div>
          {question.explanation && (
            <div className="p-4 bg-sky-50/70 border border-sky-200 rounded-xl text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
              {question.explanation}
            </div>
          )}
          <pre className="bg-slate-900 text-emerald-300 font-mono text-xs p-4 rounded-xl overflow-x-auto leading-relaxed">
            {session.relationshipDiagram}
          </pre>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <Terminal className="w-4 h-4 text-indigo-600" />
              <span>Trình soạn thảo SQL (Hỗ trợ SQLite &amp; cú pháp Oracle phổ biến)</span>
            </div>
            <button
              type="button"
              onClick={() => onSqlChange('')}
              className="text-[11px] text-slate-500 hover:text-rose-600 flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Xóa trắng
            </button>
          </div>

          {/* Quick SQL keyword bar */}
          <div className="flex flex-wrap gap-1">
            {SQL_SNIPPETS.map(kw => (
              <button
                key={kw}
                type="button"
                onClick={() => insertAtCursor(kw)}
                className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-indigo-100 hover:text-indigo-800 text-slate-700 font-mono text-[11px] font-semibold transition-colors"
              >
                {kw.trim()}
              </button>
            ))}
          </div>

          <textarea
            ref={textareaRef}
            value={sqlValue}
            onChange={e => onSqlChange(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={5}
            spellCheck={false}
            placeholder="Nhập câu lệnh SQL của bạn tại đây... (Nhấn Ctrl + Enter để chạy)"
            className="w-full font-mono text-xs sm:text-sm bg-slate-950 text-emerald-300 placeholder:text-slate-500 rounded-xl p-3.5 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-slate-400">
              Mẹo: Nhấn <kbd className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono">Ctrl + Enter</kbd> để chạy nhanh
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRunOnly}
                disabled={isRunning || !sqlValue.trim()}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 disabled:opacity-50 transition-all"
              >
                {isRunning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 text-slate-600" />}
                <span>Chạy thử</span>
              </button>

              {!hideAnswer && (
                <button
                  type="button"
                  onClick={handleGrade}
                  disabled={isRunning || !sqlValue.trim()}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs disabled:opacity-50 transition-all"
                >
                  {isRunning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>Chạy &amp; Chấm điểm</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Run-only preview (useful in Exam mode before submission or when testing) */}
      {runOnlyResult && (
        <div className="space-y-2">
          <ResultMiniTable title="Kết quả chạy thử của bạn" result={runOnlyResult} />
        </div>
      )}

      {/* Graded Result View */}
      {evalResult && (
        <div
          className={`rounded-2xl border p-4 sm:p-5 space-y-4 shadow-xs ${
            evalResult.isCorrect
              ? 'bg-emerald-50/70 border-emerald-300'
              : 'bg-rose-50/70 border-rose-300'
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                evalResult.isCorrect ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
              }`}
            >
              {evalResult.isCorrect ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
            </div>
            <div className="space-y-1 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className={`text-sm font-bold ${evalResult.isCorrect ? 'text-emerald-900' : 'text-rose-900'}`}>
                  {evalResult.isCorrect ? 'CHÍNH XÁC!' : 'CHƯA CHÍNH XÁC'}
                </h4>
                {evalResult.wasOracleNormalized && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-100 text-sky-800">
                    Đã tự động chuyển cú pháp Oracle → SQLite
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{evalResult.feedback}</p>
              {evalResult.dmlMessage && (
                <p className="text-xs font-mono text-slate-700 bg-white/80 rounded-lg px-2.5 py-1.5 border border-slate-200 mt-1">
                  {evalResult.dmlMessage}
                </p>
              )}
            </div>
          </div>

          {evalResult.userResult && evalResult.expectedResult && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <ResultMiniTable title="Kết quả của bạn" result={evalResult.userResult} />
              <ResultMiniTable title="Kết quả đáp án chuẩn" result={evalResult.expectedResult} accent="emerald" />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
