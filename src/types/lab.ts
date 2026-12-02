export type LabSessionId = 'tp1' | 'tp2' | 'tp3' | 'tp4' | 'tp5';

export type LabQuestionKind = 'query' | 'dml' | 'theory';

export interface LabQuestion {
  id: string;
  number: number;
  sessionId: LabSessionId;
  section?: string;
  question: string;
  kind: LabQuestionKind;
  difficulty: 'Dễ' | 'Trung bình' | 'Khó';
  hint: string;
  expectedSql: string;
  oracleNote?: string;
  explanation?: string;
  orderSensitive?: boolean;
  /** For DML/DDL questions in TP1: whether executing the statement is expected to raise a constraint error */
  expectError?: boolean;
  /** For DML/DDL questions that mutate state: SQL to check DB state after execution */
  dmlCheckSql?: string;
}

export interface LabSession {
  id: LabSessionId;
  shortTitle: string;
  title: string;
  subtitle: string;
  description: string;
  topics: string[];
  accentColor: 'indigo' | 'emerald' | 'amber' | 'rose' | 'cyan';
  schemaText: string;
  relationshipDiagram: string;
  initSql: string;
  questions: LabQuestion[];
}

export interface LabExamHistoryEntry {
  id: string;
  createdAt: number;
  score: number;
  total: number;
  durationSeconds: number;
  sessionIds: LabSessionId[];
}
