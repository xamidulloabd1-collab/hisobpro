import Dexie, { type Table } from 'dexie';
import type {
  Workspace,
  FinancialAccount,
  FinancialCategory,
  Transaction,
  InternalTransfer,
  Counterparty,
  Receivable,
  Payable,
  Settlement,
  Budget,
  RecurringRule,
  FinancialProject,
  ExchangeRate,
  AppNotification,
  ActivityRecord,
} from '@/types/domain';

export interface AttachmentRow {
  id: string;
  workspaceId: string;
  entityType: string;
  entityId: string;
  name: string;
  mimeType: string;
  size: number;
  blob: Blob;
  createdAt: string;
}

export interface SettingRow {
  key: string;
  value: unknown;
}

export class HisobProDB extends Dexie {
  workspaces!: Table<Workspace, string>;
  accounts!: Table<FinancialAccount, string>;
  categories!: Table<FinancialCategory, string>;
  transactions!: Table<Transaction, string>;
  transfers!: Table<InternalTransfer, string>;
  counterparties!: Table<Counterparty, string>;
  receivables!: Table<Receivable, string>;
  payables!: Table<Payable, string>;
  settlements!: Table<Settlement, string>;
  budgets!: Table<Budget, string>;
  recurringRules!: Table<RecurringRule, string>;
  projects!: Table<FinancialProject, string>;
  exchangeRates!: Table<ExchangeRate, string>;
  notifications!: Table<AppNotification, string>;
  activities!: Table<ActivityRecord, string>;
  attachments!: Table<AttachmentRow, string>;
  settings!: Table<SettingRow, string>;

  constructor() {
    super('hisobpro_db');

    this.version(1).stores({
      workspaces: 'id, name, archived',
      accounts: 'id, workspaceId, type, currency, active',
      categories: 'id, workspaceId, type, parentId, active, order',
      transactions:
        'id, workspaceId, accountId, type, status, date, categoryId, counterpartyId, [workspaceId+date], [workspaceId+status], [workspaceId+accountId]',
      transfers:
        'id, workspaceId, sourceAccountId, destinationAccountId, status, date, [workspaceId+date]',
      counterparties: 'id, workspaceId, type, active, [workspaceId+displayName]',
      receivables: 'id, workspaceId, counterpartyId, status, dueDate, [workspaceId+status]',
      payables: 'id, workspaceId, counterpartyId, status, dueDate, [workspaceId+status]',
      settlements:
        'id, workspaceId, obligationType, obligationId, accountId, date, [workspaceId+obligationId]',
      budgets: 'id, workspaceId, active, startDate, endDate',
      recurringRules: 'id, workspaceId, active, nextOccurrenceDate',
      projects: 'id, workspaceId, status',
      exchangeRates: 'id, workspaceId, fromCurrency, toCurrency, effectiveDate',
      notifications: 'id, workspaceId, read, dismissed',
      activities: 'id, workspaceId, entityType, entityId, timestamp',
      attachments: 'id, workspaceId, entityType, entityId',
      settings: 'key',
    });
  }
}

let _db: HisobProDB | null = null;

/**
 * Returns the DB instance.
 * Works in browser AND in test (fake-indexeddb) environments.
 * Throws only during SSR when window is truly missing AND not testing.
 */
export function getDB(): HisobProDB {
  // During SSR (no window), we still allow construction
  // because Dexie works fine with fake-indexeddb in tests.
  // In real SSR, we should never call getDB() — but if we do,
  // Dexie will just use the in-memory fallback.
  if (!_db) {
    _db = new HisobProDB();
  }
  return _db;
}

export function closeDB(): void {
  if (_db) {
    _db.close();
    _db = null;
  }
}
