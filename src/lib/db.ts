import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = path.join(process.cwd(), 'soderlund-academy.db');

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (db) return db;

  db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  initSchema(db);
  return db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      birth_date TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS skill_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
      skill_id TEXT NOT NULL,
      status TEXT DEFAULT 'not_started',
      mastered_at TEXT,
      notes TEXT,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(student_id, skill_id)
    );

    CREATE TABLE IF NOT EXISTS assessments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      phase TEXT,
      subject TEXT,
      score INTEGER,
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS annual_reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
      year INTEGER NOT NULL,
      grade_equivalent TEXT,
      overall_score INTEGER,
      subject_scores TEXT,
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

// ─── Students ────────────────────────────────────────────────────────────────

export function getAllStudents() {
  const db = getDb();
  return db.prepare('SELECT * FROM students ORDER BY name').all();
}

export function getStudentById(id: number) {
  const db = getDb();
  return db.prepare('SELECT * FROM students WHERE id = ?').get(id);
}

export function createStudent(name: string, birthDate?: string) {
  const db = getDb();
  const result = db
    .prepare('INSERT INTO students (name, birth_date) VALUES (?, ?)')
    .run(name, birthDate || null);
  return result.lastInsertRowid;
}

export function updateStudent(id: number, name: string, birthDate?: string) {
  const db = getDb();
  db.prepare('UPDATE students SET name = ?, birth_date = ? WHERE id = ?').run(
    name,
    birthDate || null,
    id
  );
}

export function deleteStudent(id: number) {
  const db = getDb();
  db.prepare('DELETE FROM students WHERE id = ?').run(id);
}

// ─── Skill Progress ───────────────────────────────────────────────────────────

export function getSkillProgress(studentId: number) {
  const db = getDb();
  return db
    .prepare('SELECT * FROM skill_progress WHERE student_id = ?')
    .all(studentId);
}

export function getSkillProgressMap(studentId: number): Map<string, any> {
  const rows = getSkillProgress(studentId);
  const map = new Map<string, any>();
  for (const row of rows as any[]) {
    map.set(row.skill_id, row);
  }
  return map;
}

export function upsertSkillProgress(
  studentId: number,
  skillId: string,
  status: string,
  notes?: string
) {
  const db = getDb();
  const now = new Date().toISOString();
  const masteredAt = status === 'mastered' ? now : null;

  db.prepare(`
    INSERT INTO skill_progress (student_id, skill_id, status, mastered_at, notes, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(student_id, skill_id) DO UPDATE SET
      status = excluded.status,
      mastered_at = CASE WHEN excluded.status = 'mastered' AND mastered_at IS NULL THEN excluded.mastered_at ELSE mastered_at END,
      notes = excluded.notes,
      updated_at = excluded.updated_at
  `).run(studentId, skillId, status, masteredAt, notes || null, now);
}

// ─── Assessments ─────────────────────────────────────────────────────────────

export function getAssessments(studentId: number) {
  const db = getDb();
  return db
    .prepare('SELECT * FROM assessments WHERE student_id = ? ORDER BY date DESC')
    .all(studentId);
}

export function createAssessment(
  studentId: number,
  date: string,
  phase: string,
  subject: string,
  score: number,
  notes?: string
) {
  const db = getDb();
  const result = db
    .prepare(
      'INSERT INTO assessments (student_id, date, phase, subject, score, notes) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(studentId, date, phase, subject, score, notes || null);
  return result.lastInsertRowid;
}

// ─── Annual Reviews ───────────────────────────────────────────────────────────

export function getAnnualReviews(studentId: number) {
  const db = getDb();
  return db
    .prepare(
      'SELECT * FROM annual_reviews WHERE student_id = ? ORDER BY year DESC'
    )
    .all(studentId);
}

export function createAnnualReview(
  studentId: number,
  year: number,
  gradeEquivalent: string,
  overallScore: number,
  subjectScores: Record<string, number>,
  notes?: string
) {
  const db = getDb();
  const result = db
    .prepare(
      'INSERT INTO annual_reviews (student_id, year, grade_equivalent, overall_score, subject_scores, notes) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(
      studentId,
      year,
      gradeEquivalent,
      overallScore,
      JSON.stringify(subjectScores),
      notes || null
    );
  return result.lastInsertRowid;
}

export function updateAnnualReview(
  id: number,
  gradeEquivalent: string,
  overallScore: number,
  subjectScores: Record<string, number>,
  notes?: string
) {
  const db = getDb();
  db.prepare(
    'UPDATE annual_reviews SET grade_equivalent = ?, overall_score = ?, subject_scores = ?, notes = ? WHERE id = ?'
  ).run(
    gradeEquivalent,
    overallScore,
    JSON.stringify(subjectScores),
    notes || null,
    id
  );
}
