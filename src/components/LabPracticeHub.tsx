import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  BookOpen,
  Layers,
  Shuffle,
  CheckCircle2,
  Circle,
  ArrowLeft,
  ArrowRight,
  Trophy,
  Clock,
  Sparkles,
  Search,
  Database,
  Play,
  RotateCcw,
  CheckCheck,
  XCircle,
  GraduationCap,
  History,
  Send
} from 'lucide-react';
import { LAB_SESSIONS, getLabSessionById } from '../data/labSessions';
import { LabQuestion, LabSession, LabSessionId, LabExamHistoryEntry } from '../types/lab';
import {
  LabEvaluationResult,
  evaluateLabQuestion,
  generateComprehensiveExam
} from '../lib/labEvaluator';
import {
  getCompletedMap,
  setQuestionCompleted,
  getDraftMap,
  saveQuestionDraft,
  getExamHistory,
  addExamHistory
} from '../lib/labProgress';
import { LabSqlWorkspace } from './LabSqlWorkspace';

type HubView = 'overview' | 'session' | 'exam';
type QuestionFilter = 'all' | 'todo' | 'done' | 'Dễ' | 'Trung bình' | 'Khó';

const ACCENT_STYLES: Record<
  LabSession['accentColor'],
  { badge: string; border: string; bar: string; btn: string; light: string }
> = {
  indigo: {
    badge: 'bg-indigo-100 text-indigo-800',
    border: 'hover:border-indigo-300',
    bar: 'bg-indigo-600',
    btn: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    light: 'bg-indigo-50/60 border-indigo-200'
  },
  emerald: {
    badge: 'bg-emerald-100 text-emerald-800',
    border: 'hover:border-emerald-300',
    bar: 'bg-emerald-600',
    btn: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    light: 'bg-emerald-50/60 border-emerald-200'
  },
  amber: {
    badge: 'bg-amber-100 text-amber-800',
    border: 'hover:border-amber-300',
    bar: 'bg-amber-500',
    btn: 'bg-amber-600 hover:bg-amber-700 text-white',
    light: 'bg-amber-50/60 border-amber-200'
  },
  rose: {
    badge: 'bg-rose-100 text-rose-800',
    border: 'hover:border-rose-300',
    bar: 'bg-rose-600',
    btn: 'bg-rose-600 hover:bg-rose-700 text-white',
    light: 'bg-rose-50/60 border-rose-200'
  },
  cyan: {
    badge: 'bg-cyan-100 text-cyan-800',
    border: 'hover:border-cyan-300',
    bar: 'bg-cyan-600',
    btn: 'bg-cyan-600 hover:bg-cyan-700 text-white',
    light: 'bg-cyan-50/60 border-cyan-200'
  }
};

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const LabPracticeHub: React.FC = () => {
  const [view, setView] = useState<HubView>('overview');

  // Persistent progress & drafts
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>(() => getCompletedMap());
  const [drafts, setDrafts] = useState<Record<string, string>>(() => getDraftMap());
  const [examHistory, setExamHistory] = useState<LabExamHistoryEntry[]>(() => getExamHistory());

  // Session Practice state
  const [activeSessionId, setActiveSessionId] = useState<LabSessionId>('tp2');
  const [activeQuestionId, setActiveQuestionId] = useState<string>('');
  const [questionFilter, setQuestionFilter] = useState<QuestionFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Comprehensive 10-question Exam state
  const [examSessionSelection, setExamSessionSelection] = useState<LabSessionId[]>([
    'tp1',
    'tp2',
    'tp3',
    'tp4',
    'tp5'
  ]);
  const [examStrictMode, setExamStrictMode] = useState<boolean>(true);
  const [examQuestions, setExamQuestions] = useState<LabQuestion[]>([]);
  const [examIndex, setExamIndex] = useState<number>(0);
  const [examAnswers, setExamAnswers] = useState<Record<string, string>>({});
  const [examResults, setExamResults] = useState<Record<string, LabEvaluationResult>>({});
  const [examSubmitted, setExamSubmitted] = useState<boolean>(false);
  const [isGradingExam, setIsGradingExam] = useState<boolean>(false);
  const [examSeconds, setExamSeconds] = useState<number>(0);

  // Timer for Exam mode
  useEffect(() => {
    if (view !== 'exam' || examSubmitted || examQuestions.length === 0) return;
    const timer = window.setInterval(() => {
      setExamSeconds(prev => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [view, examSubmitted, examQuestions.length]);

  const activeSession = useMemo(
    () => getLabSessionById(activeSessionId) || LAB_SESSIONS[0],
    [activeSessionId]
  );

  // Overall progress stats
  const totalQuestionsCount = useMemo(
    () => LAB_SESSIONS.reduce((sum, s) => sum + s.questions.length, 0),
    []
  );
  const totalCompletedCount = useMemo(
    () =>
      LAB_SESSIONS.reduce(
        (sum, s) => sum + s.questions.filter(q => completedMap[q.id]).length,
        0
      ),
    [completedMap]
  );

  // Filtered questions in Session Practice
  const filteredSessionQuestions = useMemo(() => {
    const qText = searchQuery.trim().toLowerCase();
    return activeSession.questions.filter(q => {
      if (questionFilter === 'todo' && completedMap[q.id]) return false;
      if (questionFilter === 'done' && !completedMap[q.id]) return false;
      if (
        (questionFilter === 'Dễ' || questionFilter === 'Trung bình' || questionFilter === 'Khó') &&
        q.difficulty !== questionFilter
      ) {
        return false;
      }
      if (qText) {
        const hay = `câu ${q.number} ${q.question} ${q.section || ''}`.toLowerCase();
        if (!hay.includes(qText)) return false;
      }
      return true;
    });
  }, [activeSession, questionFilter, searchQuery, completedMap]);

  const currentSessionQuestion = useMemo(() => {
    return (
      activeSession.questions.find(q => q.id === activeQuestionId) ||
      filteredSessionQuestions[0] ||
      activeSession.questions[0]
    );
  }, [activeSession, activeQuestionId, filteredSessionQuestions]);

  // Open a specific practical session
  const openSession = (sessionId: LabSessionId) => {
    const sess = getLabSessionById(sessionId) || LAB_SESSIONS[0];
    setActiveSessionId(sess.id);
    // Pick first unfinished question, or Q1
    const firstTodo = sess.questions.find(q => !completedMap[q.id]) || sess.questions[0];
    setActiveQuestionId(firstTodo.id);
    setQuestionFilter('all');
    setSearchQuery('');
    setView('session');
  };

  // Start / regenerate a 10-question Comprehensive Exam
  const startComprehensiveExam = (sessionIds?: LabSessionId[]) => {
    const chosen = sessionIds && sessionIds.length > 0 ? sessionIds : examSessionSelection;
    const generated = generateComprehensiveExam(LAB_SESSIONS, chosen, 10);
    setExamQuestions(generated);
    setExamIndex(0);
    setExamAnswers({});
    setExamResults({});
    setExamSubmitted(false);
    setExamSeconds(0);
    setView('exam');
  };

  const toggleExamSessionOption = (id: LabSessionId) => {
    setExamSessionSelection(prev => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev; // Phải chọn ít nhất 1 buổi
        return prev.filter(x => x !== id);
      }
      return [...prev, id];
    });
  };

  // Handle SQL draft change in Session mode
  const handleSessionSqlChange = (qId: string, val: string) => {
    setDrafts(prev => ({ ...prev, [qId]: val }));
    saveQuestionDraft(qId, val);
  };

  // Handle evaluation in Session mode
  const handleSessionEvaluated = (q: LabQuestion, res: LabEvaluationResult) => {
    if (res.isCorrect) {
      const updated = setQuestionCompleted(q.id, true);
      setCompletedMap(updated);
      confetti({
        particleCount: 90,
        spread: 65,
        origin: { y: 0.65 }
      });
    }
  };

  // Submit & grade all 10 questions in Exam mode
  const handleSubmitExam = async () => {
    if (examQuestions.length === 0) return;
    setIsGradingExam(true);
    try {
      const gradedMap: Record<string, LabEvaluationResult> = {};
      let score = 0;

      for (const q of examQuestions) {
        const sess = getLabSessionById(q.sessionId);
        if (!sess) continue;
        const userSql = examAnswers[q.id] || '';
        const res = await evaluateLabQuestion(q, userSql, sess.initSql);
        gradedMap[q.id] = res;
        if (res.isCorrect) {
          score += 1;
          setCompletedMap(setQuestionCompleted(q.id, true));
        }
      }

      setExamResults(gradedMap);
      setExamSubmitted(true);

      const entry: LabExamHistoryEntry = {
        id: `exam-${Date.now()}`,
        createdAt: Date.now(),
        score,
        total: examQuestions.length,
        durationSeconds: examSeconds,
        sessionIds: Array.from(new Set(examQuestions.map(q => q.sessionId)))
      };
      setExamHistory(addExamHistory(entry));

      if (score >= Math.ceil(examQuestions.length * 0.8)) {
        confetti({
          particleCount: 160,
          spread: 85,
          origin: { y: 0.6 }
        });
      }
    } finally {
      setIsGradingExam(false);
    }
  };

  // =========================================================================
  // VIEW 1: COURSE OVERVIEW (5 BUỔI + ĐỀ TỔNG HỢP 10 CÂU)
  // =========================================================================
  if (view === 'overview') {
    const overallPct = Math.round((totalCompletedCount / Math.max(1, totalQuestionsCount)) * 100);

    return (
      <div className="space-y-6">
        {/* Hero Banner */}
        <div className="bg-gradient-to-br from-indigo-700 via-indigo-600 to-blue-600 rounded-2xl p-6 text-white shadow-sm relative overflow-hidden">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-xs text-xs font-semibold">
                <GraduationCap className="w-4 h-4" />
                <span>Trọn bộ 5 Buổi Thực Hành CSDL • {totalQuestionsCount} Câu Hỏi</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                Ôn tập Thực hành SQL theo từng Buổi &amp; Đề Tổng Hợp 10 Câu
              </h2>
              <p className="text-xs sm:text-sm text-indigo-100 leading-relaxed">
                Tổng hợp đầy đủ 100% câu hỏi và dữ liệu thật từ 5 buổi thực hành (TTNN, Thư viện, Công trình, Mạng Máy Tính).
                Chạy SQL trực tiếp trên SQLite, tự động chấm điểm và trộn đề 10 câu ngẫu nhiên.
              </p>
            </div>

            {/* Progress & Quick Exam CTA */}
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-4 min-w-[260px] space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>Tiến độ toàn khóa</span>
                <span className="font-bold text-white">
                  {totalCompletedCount}/{totalQuestionsCount} câu ({overallPct}%)
                </span>
              </div>
              <div className="w-full h-2.5 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-400 rounded-full transition-all duration-500"
                  style={{ width: `${overallPct}%` }}
                />
              </div>
              <button
                type="button"
                onClick={() => startComprehensiveExam(['tp1', 'tp2', 'tp3', 'tp4', 'tp5'])}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white text-indigo-700 hover:bg-indigo-50 rounded-xl text-xs font-extrabold shadow-xs transition-all"
              >
                <Shuffle className="w-4 h-4" />
                <span>Làm ngay Đề Tổng Hợp 10 Câu</span>
              </button>
            </div>
          </div>
        </div>

        {/* 5 Sessions Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-600" />
              <span>Chọn Buổi Thực Hành để Luyện Tập ({LAB_SESSIONS.length} buổi)</span>
            </h3>
            <span className="text-xs text-slate-500 hidden sm:inline">
              Mỗi buổi tự động nạp đúng CSDL gốc để chạy SQL
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {LAB_SESSIONS.map(session => {
              const done = session.questions.filter(q => completedMap[q.id]).length;
              const total = session.questions.length;
              const pct = Math.round((done / Math.max(1, total)) * 100);
              const style = ACCENT_STYLES[session.accentColor];

              return (
                <div
                  key={session.id}
                  onClick={() => openSession(session.id)}
                  className={`bg-white rounded-2xl border border-slate-200 ${style.border} p-5 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-4 group`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-extrabold ${style.badge}`}>
                        {session.shortTitle}
                      </span>
                      <span className="text-xs font-bold text-slate-500">
                        {total} câu hỏi
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-indigo-700 transition-colors leading-snug">
                        {session.title}
                      </h4>
                      <p className="text-xs font-semibold text-slate-500 mt-1 flex items-center gap-1">
                        <Database className="w-3.5 h-3.5 text-slate-400" />
                        {session.subtitle}
                      </p>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {session.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {session.topics.map(tag => (
                        <span
                          key={tag}
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-2 border-t border-slate-100">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                      <span>Đã hoàn thành</span>
                      <span>
                        {done}/{total} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${style.bar} rounded-full transition-all duration-500`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <button
                      type="button"
                      className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${style.btn}`}
                    >
                      <span>{done > 0 && done < total ? 'Tiếp tục luyện tập' : done === total ? 'Ôn lại buổi này' : 'Vào luyện tập'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Comprehensive 10-Question Exam Builder Card */}
        <div className="bg-white rounded-2xl border-2 border-indigo-200 p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold">
                <Trophy className="w-3.5 h-3.5" />
                <span>Phần Tổng Hợp • Thi thử &amp; Luyện Đề</span>
              </div>
              <h3 className="text-lg font-extrabold text-slate-900">
                Bộ Đề Tổng Hợp 10 Câu Ngẫu Nhiên
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Hệ thống tự động rút ngẫu nhiên <strong>10 câu hỏi SQL</strong> trải đều từ các buổi thực hành bạn chọn,
                tự động chuyển đổi CSDL tương ứng cho từng câu và chấm điểm thang 10 khi nộp bài.
              </p>
            </div>

            <button
              type="button"
              onClick={() => startComprehensiveExam()}
              className="shrink-0 flex items-center justify-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-extrabold shadow-sm transition-all"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Tạo Đề 10 Câu &amp; Bắt đầu</span>
            </button>
          </div>

          {/* Exam Options */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-3 border-t border-slate-100">
            <div className="lg:col-span-7 space-y-2">
              <div className="text-xs font-bold text-slate-700">
                1. Chọn phạm vi buổi thực hành muốn trộn vào đề 10 câu:
              </div>
              <div className="flex flex-wrap gap-2">
                {LAB_SESSIONS.map(s => {
                  const active = examSessionSelection.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleExamSessionOption(s.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                        active
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      {active ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                      <span>{s.shortTitle}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-2">
              <div className="text-xs font-bold text-slate-700">2. Chế độ làm đề:</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setExamStrictMode(true)}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    examStrictMode
                      ? 'bg-indigo-50 border-indigo-400 text-indigo-900'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-bold">Thi thử nghiêm túc</div>
                  <div className="text-[11px] opacity-80">Ẩn đáp án, nộp bài chấm 1 lần</div>
                </button>
                <button
                  type="button"
                  onClick={() => setExamStrictMode(false)}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    !examStrictMode
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-bold">Luyện đề linh hoạt</div>
                  <div className="text-[11px] opacity-80">Cho phép xem gợi ý &amp; chấm ngay</div>
                </button>
              </div>
            </div>
          </div>

          {/* Recent Exam History */}
          {examHistory.length > 0 && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                <History className="w-4 h-4 text-indigo-500" />
                <span>Lịch sử làm Đề Tổng Hợp gần đây:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {examHistory.slice(0, 6).map(h => (
                  <div
                    key={h.id}
                    className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center gap-2"
                  >
                    <span
                      className={`font-extrabold ${
                        h.score >= 8 ? 'text-emerald-600' : h.score >= 5 ? 'text-amber-600' : 'text-rose-600'
                      }`}
                    >
                      {h.score}/{h.total} điểm
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDuration(h.durationSeconds)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: SESSION PRACTICE (LUYỆN TẬP TỪNG BUỔI)
  // =========================================================================
  if (view === 'session') {
    const sessionDone = activeSession.questions.filter(q => completedMap[q.id]).length;
    const sessionTotal = activeSession.questions.length;
    const sessionPct = Math.round((sessionDone / Math.max(1, sessionTotal)) * 100);
    const currentIdx = activeSession.questions.findIndex(q => q.id === currentSessionQuestion.id);

    return (
      <div className="space-y-4">
        {/* Top Session Navigation Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setView('overview')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Tất cả buổi</span>
              </button>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                  {activeSession.title}
                </h2>
                <p className="text-[11px] text-slate-500">{activeSession.subtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-xs font-bold text-slate-700">
                  {sessionDone}/{sessionTotal} câu hoàn thành ({sessionPct}%)
                </div>
                <div className="w-36 h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all"
                    style={{ width: `${sessionPct}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => startComprehensiveExam([activeSession.id])}
                title="Tạo đề 10 câu ngẫu nhiên chỉ trong buổi này"
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold transition-colors"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Trộn 10 câu buổi này</span>
              </button>
            </div>
          </div>

          {/* Quick Session Switcher Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {LAB_SESSIONS.map(s => {
              const isCurr = s.id === activeSession.id;
              const sDone = s.questions.filter(q => completedMap[q.id]).length;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => openSession(s.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                    isCurr
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {s.shortTitle} ({sDone}/{s.questions.length})
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => startComprehensiveExam(['tp1', 'tp2', 'tp3', 'tp4', 'tp5'])}
              className="px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1 ml-auto"
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>Đề Tổng Hợp 10 Câu</span>
            </button>
          </div>
        </div>

        {/* Main 2-column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Question List */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-3.5 shadow-xs space-y-3">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Tìm nhanh câu hỏi..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Filter Chips */}
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: 'all', label: `Tất cả (${sessionTotal})` },
                  { id: 'todo', label: `Chưa làm (${sessionTotal - sessionDone})` },
                  { id: 'done', label: `Đã xong (${sessionDone})` },
                  { id: 'Dễ', label: 'Dễ' },
                  { id: 'Trung bình', label: 'TB' },
                  { id: 'Khó', label: 'Khó' }
                ] as { id: QuestionFilter; label: string }[]
              ).map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setQuestionFilter(f.id)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                    questionFilter === f.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Scrollable List */}
            <div className="space-y-1.5 max-h-[640px] overflow-y-auto pr-1">
              {filteredSessionQuestions.length === 0 ? (
                <div className="text-xs text-slate-400 text-center py-8 italic">
                  Không có câu hỏi nào phù hợp bộ lọc.
                </div>
              ) : (
                filteredSessionQuestions.map(q => {
                  const isSelected = currentSessionQuestion.id === q.id;
                  const isDone = !!completedMap[q.id];
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setActiveQuestionId(q.id)}
                      className={`w-full text-left p-3 rounded-xl border transition-all ${
                        isSelected
                          ? 'bg-indigo-50/90 border-indigo-400 ring-1 ring-indigo-200 shadow-2xs'
                          : isDone
                          ? 'bg-emerald-50/40 border-emerald-200/80 hover:border-emerald-300'
                          : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-1.5">
                          {isDone ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          ) : (
                            <Circle className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                          )}
                          <span className="text-xs font-extrabold text-slate-700">Câu {q.number}</span>
                          {q.section && (
                            <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                              {q.section === 'Phần có hướng dẫn' ? 'Hướng dẫn' : 'Tự luyện'}
                            </span>
                          )}
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            q.difficulty === 'Dễ'
                              ? 'bg-emerald-100 text-emerald-700'
                              : q.difficulty === 'Trung bình'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {q.difficulty}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 line-clamp-2 leading-snug">{q.question}</p>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right: SQL Solving Workspace */}
          <div className="lg:col-span-8 space-y-4">
            <LabSqlWorkspace
              session={activeSession}
              question={currentSessionQuestion}
              sqlValue={drafts[currentSessionQuestion.id] || ''}
              onSqlChange={val => handleSessionSqlChange(currentSessionQuestion.id, val)}
              onEvaluated={res => handleSessionEvaluated(currentSessionQuestion, res)}
              isCompleted={!!completedMap[currentSessionQuestion.id]}
              onToggleTheoryCompleted={() => {
                const next = !completedMap[currentSessionQuestion.id];
                setCompletedMap(setQuestionCompleted(currentSessionQuestion.id, next));
              }}
            />

            {/* Prev / Next Navigation */}
            <div className="flex items-center justify-between bg-white rounded-2xl border border-slate-200 px-4 py-3 shadow-xs">
              <button
                type="button"
                disabled={currentIdx <= 0}
                onClick={() => {
                  if (currentIdx > 0) setActiveQuestionId(activeSession.questions[currentIdx - 1].id);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-40 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Câu trước</span>
              </button>

              <span className="text-xs font-semibold text-slate-500">
                Câu {currentIdx + 1} / {sessionTotal} ({activeSession.shortTitle})
              </span>

              <button
                type="button"
                disabled={currentIdx >= sessionTotal - 1}
                onClick={() => {
                  if (currentIdx < sessionTotal - 1) {
                    setActiveQuestionId(activeSession.questions[currentIdx + 1].id);
                  }
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 transition-colors"
              >
                <span>Câu tiếp theo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 3: COMPREHENSIVE 10-QUESTION EXAM (ĐỀ TỔNG HỢP 10 CÂU)
  // =========================================================================
  const currentExamQ = examQuestions[examIndex];
  const currentExamSession = currentExamQ ? getLabSessionById(currentExamQ.sessionId) : undefined;
  const answeredCount = examQuestions.filter(q => (examAnswers[q.id] || '').trim().length > 0).length;
  const examScore = examQuestions.filter(q => examResults[q.id]?.isCorrect).length;

  return (
    <div className="space-y-5">
      {/* Exam Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setView('overview')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Tổng quan</span>
            </button>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span>Bộ Đề Tổng Hợp 10 Câu Thực Hành SQL</span>
              </h2>
              <p className="text-[11px] text-slate-500">
                {examStrictMode
                  ? 'Chế độ Thi thử • Tự động nạp đúng CSDL theo từng câu'
                  : 'Chế độ Luyện đề • Cho phép xem gợi ý & chấm ngay từng câu'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-mono font-bold">
              <Clock className="w-3.5 h-3.5 text-indigo-600" />
              <span>{formatDuration(examSeconds)}</span>
            </div>

            <button
              type="button"
              onClick={() => startComprehensiveExam()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Đổi bộ đề mới</span>
            </button>

            {!examSubmitted && (
              <button
                type="button"
                onClick={handleSubmitExam}
                disabled={isGradingExam}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-xs disabled:opacity-50 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {isGradingExam
                    ? 'Đang chấm 10 câu...'
                    : `Nộp bài & Chấm điểm (${answeredCount}/${examQuestions.length})`}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* 10-Question Navigator Pills */}
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
          {examQuestions.map((q, idx) => {
            const isCurr = idx === examIndex;
            const hasDraft = (examAnswers[q.id] || '').trim().length > 0;
            const graded = examResults[q.id];
            const sess = getLabSessionById(q.sessionId);

            let pillClass = 'bg-slate-50 text-slate-600 border-slate-200 hover:border-indigo-300';
            if (graded) {
              pillClass = graded.isCorrect
                ? 'bg-emerald-100 text-emerald-800 border-emerald-400'
                : 'bg-rose-100 text-rose-800 border-rose-400';
            } else if (hasDraft) {
              pillClass = 'bg-indigo-50 text-indigo-800 border-indigo-300';
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setExamIndex(idx)}
                className={`p-2 rounded-xl border text-center transition-all ${pillClass} ${
                  isCurr ? 'ring-2 ring-indigo-500 ring-offset-1 font-extrabold' : 'font-semibold'
                }`}
              >
                <div className="text-xs flex items-center justify-center gap-1">
                  <span>#{idx + 1}</span>
                  {graded &&
                    (graded.isCorrect ? (
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <XCircle className="w-3 h-3 text-rose-600" />
                    ))}
                </div>
                <div className="text-[10px] opacity-75 truncate">{sess?.shortTitle}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Exam Summary Banner (Shown after submission) */}
      {examSubmitted && (
        <div
          className={`rounded-2xl border-2 p-5 shadow-xs space-y-4 ${
            examScore >= 8
              ? 'bg-emerald-50/70 border-emerald-300'
              : examScore >= 5
              ? 'bg-amber-50/70 border-amber-300'
              : 'bg-rose-50/70 border-rose-300'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white shadow-xs flex items-center justify-center">
                <Trophy
                  className={`w-7 h-7 ${
                    examScore >= 8
                      ? 'text-emerald-600'
                      : examScore >= 5
                      ? 'text-amber-500'
                      : 'text-rose-500'
                  }`}
                />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Kết quả: {examScore} / {examQuestions.length} điểm ({Math.round((examScore / Math.max(1, examQuestions.length)) * 100)}%)
                </h3>
                <p className="text-xs text-slate-600">
                  Thời gian hoàn thành: <strong>{formatDuration(examSeconds)}</strong> • Bấm vào từng câu bên dưới để xem chi tiết đáp án chuẩn và sửa lại bài làm.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => startComprehensiveExam()}
              className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-extrabold shadow-xs transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>Làm Đề 10 Câu Mới</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {examQuestions.map((q, idx) => {
              const r = examResults[q.id];
              const sess = getLabSessionById(q.sessionId);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setExamIndex(idx)}
                  className={`p-2.5 rounded-xl border text-left text-xs flex items-center justify-between gap-2 bg-white hover:bg-slate-50 transition-colors ${
                    idx === examIndex ? 'border-indigo-500 ring-1 ring-indigo-300' : 'border-slate-200'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="font-extrabold text-slate-800">
                      Câu {idx + 1} ({sess?.shortTitle} - C.{q.number}):{' '}
                    </span>
                    <span className="text-slate-600 truncate block">{q.question}</span>
                  </div>
                  {r?.isCorrect ? (
                    <span className="shrink-0 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center gap-1">
                      <CheckCheck className="w-3 h-3" /> Đúng
                    </span>
                  ) : (
                    <span className="shrink-0 px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold text-[10px]">
                      Chưa đúng
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Exam Question Workspace */}
      {currentExamQ && currentExamSession && (
        <div className="space-y-4">
          <LabSqlWorkspace
            session={currentExamSession}
            question={currentExamQ}
            sqlValue={examAnswers[currentExamQ.id] || ''}
            onSqlChange={val => setExamAnswers(prev => ({ ...prev, [currentExamQ.id]: val }))}
            hideAnswer={examStrictMode && !examSubmitted}
            externalEval={examResults[currentExamQ.id] || null}
            onEvaluated={res => {
              setExamResults(prev => ({ ...prev, [currentExamQ.id]: res }));
              if (res.isCorrect) {
                setCompletedMap(setQuestionCompleted(currentExamQ.id, true));
              }
            }}
          />

          {/* Prev / Next in Exam */}
          <div className="flex items-center justify-between bg-white rounded-2xl border border-slate-200 px-4 py-3 shadow-xs">
            <button
              type="button"
              disabled={examIndex <= 0}
              onClick={() => setExamIndex(i => Math.max(0, i - 1))}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-40 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Câu {examIndex > 0 ? examIndex : 1}</span>
            </button>

            <span className="text-xs font-bold text-slate-600">
              Đề tổng hợp: Câu {examIndex + 1} / {examQuestions.length}
            </span>

            {examIndex < examQuestions.length - 1 ? (
              <button
                type="button"
                onClick={() => setExamIndex(i => Math.min(examQuestions.length - 1, i + 1))}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
              >
                <span>Câu {examIndex + 2}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : !examSubmitted ? (
              <button
                type="button"
                onClick={handleSubmitExam}
                disabled={isGradingExam}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Nộp bài &amp; Chấm điểm</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startComprehensiveExam()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Tạo đề mới</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
