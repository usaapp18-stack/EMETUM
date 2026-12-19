import fs from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';

export type UserRole = 'client' | 'admin';
export type InquiryType = 'product' | 'custom' | 'general';
export type InquiryStatus = 'new' | 'in_review' | 'proposal_sent' | 'converted' | 'closed';
export type ProjectStatus = 'planning' | 'in_progress' | 'review' | 'completed' | 'paused';
export type MilestoneStatus =
  | 'pending'
  | 'in_progress'
  | 'awaiting_client'
  | 'approved'
  | 'changes_requested';

export interface DbUserRow {
  id: number;
  email: string;
  name: string;
  secondary_contact: string;
  role: UserRole;
  password_hash: string;
  must_change_password: number;
  created_at: string;
  updated_at: string;
}

export interface SafeUser {
  id: number;
  email: string;
  name: string;
  secondaryContact: string;
  role: UserRole;
  mustChangePassword: boolean;
  createdAt: string;
}

let dbInstance: DatabaseSync | null = null;

function resolveDatabasePath(): string {
  const configured = (process.env.DATABASE_PATH || '').trim();
  const baseDir = process.cwd();
  const rawTarget = configured || path.join('data', 'emetum.sqlite');
  const resolved = path.resolve(baseDir, rawTarget);

  // Keep relative paths inside project root unless an explicit absolute path is provided by operator
  if (!path.isAbsolute(rawTarget) && !resolved.startsWith(baseDir + path.sep)) {
    throw new Error('Invalid relative DATABASE_PATH outside project directory.');
  }

  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  return resolved;
}

export function initDatabase(): DatabaseSync {
  if (dbInstance) return dbInstance;

  const dbPath = resolveDatabasePath();
  const db = new DatabaseSync(dbPath);

  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      secondary_contact TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT 'client' CHECK (role IN ('client', 'admin')),
      password_hash TEXT NOT NULL,
      must_change_password INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      token_hash TEXT NOT NULL UNIQUE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      last_used_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

    CREATE TABLE IF NOT EXISTS password_resets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      used_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_password_resets_user_id ON password_resets(user_id);

    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      type TEXT NOT NULL DEFAULT 'general' CHECK (type IN ('product', 'custom', 'general')),
      subject TEXT NOT NULL,
      product_id TEXT,
      status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_review', 'proposal_sent', 'converted', 'closed')),
      contact_name TEXT NOT NULL,
      contact_email TEXT NOT NULL DEFAULT '',
      secondary_contact TEXT NOT NULL DEFAULT '',
      initial_message TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_inquiries_user_id ON inquiries(user_id);
    CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries(status);

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      inquiry_id INTEGER REFERENCES inquiries(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      summary TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'planning' CHECK (status IN ('planning', 'in_progress', 'review', 'completed', 'paused')),
      staging_url TEXT NOT NULL DEFAULT '',
      docs_url TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);
    CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);

    CREATE TABLE IF NOT EXISTS project_milestones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'awaiting_client', 'approved', 'changes_requested')),
      due_date TEXT NOT NULL DEFAULT '',
      client_feedback TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_milestones_project_id ON project_milestones(project_id);

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entity_type TEXT NOT NULL CHECK (entity_type IN ('inquiry', 'project')),
      entity_id INTEGER NOT NULL,
      author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      author_role TEXT NOT NULL CHECK (author_role IN ('client', 'admin', 'system')),
      author_name TEXT NOT NULL,
      body TEXT NOT NULL,
      is_internal INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_messages_entity ON messages(entity_type, entity_id);

    CREATE TABLE IF NOT EXISTS email_outbox (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipient_email TEXT NOT NULL,
      template TEXT NOT NULL,
      subject TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('sent', 'queued_no_smtp', 'failed')),
      error_message TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  dbInstance = db;
  return db;
}

export function getDb(): DatabaseSync {
  return initDatabase();
}

export function toSafeUser(row: DbUserRow): SafeUser {
  return {
    id: Number(row.id),
    email: row.email,
    name: row.name,
    secondaryContact: row.secondary_contact,
    role: row.role,
    mustChangePassword: Boolean(row.must_change_password),
    createdAt: row.created_at,
  };
}
