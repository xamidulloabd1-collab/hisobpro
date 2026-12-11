// ============================================================
// HisobPro — Domain Models
// All financial amounts are canonical decimal strings
// (e.g. "1000000.00"), never JS floats.
// ============================================================

export type CurrencyCode = 'UZS' | 'USD' | 'EUR' | 'RUB' | 'GBP' | 'KZT';

// ---------------- WORKSPACE ----------------
export interface Workspace {
  id: string;
  name: string;
  businessName: string;
  businessType: string;
  logo?: string;
  baseCurrency: CurrencyCode;
  timezone: string;
  financialYearStart: number; // 1..12
  reportingPreferences: {
    cashBasisDefault: boolean;
    showEstimates: boolean;
  };
  createdAt: string;
  updatedAt: string;
  archived: boolean;
}

// ---------------- ACCOUNT ----------------
export type AccountType = 'cash' | 'bank' | 'card' | 'wallet' | 'savings' | 'other';

export interface FinancialAccount {
  id: string;
  workspaceId: string;
  name: string;
  type: AccountType;
  currency: CurrencyCode;
  openingBalance: string;
  openingBalanceDate: string;
  color: string;
  icon: string;
  description?: string;
  active: boolean;
  includeInTotals: boolean;
  createdAt: string;
  updatedAt: string;
}

// ---------------- CATEGORY ----------------
export type CategoryType = 'income' | 'expense' | 'financing' | 'capital' | 'other';

export interface FinancialCategory {
  id: string;
  workspaceId: string;
  name: string;
  parentId?: string;
  type: CategoryType;
  reportingClassification?: string;
  color: string;
  icon?: string;
  description?: string;
  active: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

// ---------------- COUNTERPARTY ----------------
export type CounterpartyType = 'customer' | 'supplier' | 'partner' | 'other';

export interface Counterparty {
  id: string;
  workspaceId: string;
  displayName: string;
  type: CounterpartyType;
  companyName?: string;
  phone?: string;
  email?: string;
  notes?: string;
  tags: string[];
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

// ---------------- TRANSACTION ----------------
export type TransactionType =
  | 'income'
  | 'expense'
  | 'transfer'
  | 'receivable_settlement'
  | 'payable_settlement'
  | 'income_refund'
  | 'expense_refund'
  | 'capital_contribution'
  | 'owner_withdrawal'
  | 'financing_receipt'
  | 'financing_repayment'
  | 'balance_adjustment';

export type TransactionStatus = 'draft' | 'pending' | 'posted' | 'voided';

export interface Transaction {
  id: string;
  workspaceId: string;
  number: string;
  type: TransactionType;
  accountId: string;
  categoryId?: string;
  counterpartyId?: string;
  amount: string;
  currency: CurrencyCode;
  date: string;
  description: string;
  reference?: string;
  paymentMethod?: string;
  projectId?: string;
  tags: string[];
  attachmentIds: string[];
  linkedObligationId?: string;
  recurringRuleId?: string;
  status: TransactionStatus;
  createdAt: string;
  updatedAt: string;
  postedAt?: string;
  voidedAt?: string;
  voidReason?: string;
}

// ---------------- INTERNAL TRANSFER ----------------
export interface InternalTransfer {
  id: string;
  workspaceId: string;
  sourceAccountId: string;
  destinationAccountId: string;
  sourceAmount: string;
  sourceCurrency: CurrencyCode;
  destinationAmount: string;
  destinationCurrency: CurrencyCode;
  exchangeRate?: string;
  feeAmount?: string;
  feeAccountId?: string;
  date: string;
  description: string;
  reference?: string;
  status: TransactionStatus;
  createdAt: string;
  updatedAt: string;
}

// ---------------- OBLIGATIONS ----------------
export type ObligationStatus =
  | 'draft'
  | 'outstanding'
  | 'partially_settled'
  | 'settled'
  | 'overdue'
  | 'cancelled';

export interface Receivable {
  id: string;
  workspaceId: string;
  counterpartyId: string;
  referenceNumber: string;
  description: string;
  originalAmount: string;
  currency: CurrencyCode;
  recognitionCategoryId?: string;
  recognitionDate: string;
  dueDate: string;
  projectId?: string;
  status: ObligationStatus;
  notes?: string;
  attachmentIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Payable {
  id: string;
  workspaceId: string;
  counterpartyId: string;
  referenceNumber: string;
  description: string;
  originalAmount: string;
  currency: CurrencyCode;
  recognitionCategoryId?: string;
  recognitionDate: string;
  dueDate: string;
  projectId?: string;
  status: ObligationStatus;
  notes?: string;
  attachmentIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Settlement {
  id: string;
  workspaceId: string;
  obligationType: 'receivable' | 'payable';
  obligationId: string;
  accountId: string;
  amount: string;
  currency: CurrencyCode;
  date: string;
  description?: string;
  transactionId: string;
  createdAt: string;
}

// ---------------- BUDGET ----------------
export interface Budget {
  id: string;
  workspaceId: string;
  name: string;
  scope: 'total_expenses' | 'category' | 'account' | 'project';
  categoryId?: string;
  accountId?: string;
  projectId?: string;
  plannedAmount: string;
  currency: CurrencyCode;
  startDate: string;
  endDate: string;
  alertThreshold: number;
  reportingBasis: 'cash' | 'accrual';
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

// ---------------- RECURRING ----------------
export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom';

export interface RecurringRule {
  id: string;
  workspaceId: string;
  name: string;
  template: Omit<Transaction, 'id' | 'workspaceId' | 'number' | 'createdAt' | 'updatedAt' | 'status'>;
  frequency: RecurrenceFrequency;
  interval: number;
  startDate: string;
  nextOccurrenceDate: string;
  endDate?: string;
  maxOccurrences?: number;
  generationMode: 'reminder' | 'draft' | 'pending';
  active: boolean;
  lastGeneratedDate?: string;
  occurrenceCount: number;
  createdAt: string;
  updatedAt: string;
}

// ---------------- PROJECT ----------------
export interface FinancialProject {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  plannedBudget?: string;
  currency: CurrencyCode;
  status: 'active' | 'completed' | 'archived';
  color: string;
  createdAt: string;
  updatedAt: string;
}

// ---------------- NOTIFICATION / ACTIVITY ----------------
export interface AppNotification {
  id: string;
  workspaceId: string;
  type: string;
  title: string;
  message: string;
  entityType?: string;
  entityId?: string;
  read: boolean;
  dismissed: boolean;
  createdAt: string;
}

export interface ActivityRecord {
  id: string;
  workspaceId: string;
  entityType: string;
  entityId: string;
  action: string;
  timestamp: string;
  summary: string;
  metadata?: Record<string, unknown>;
}

// ---------------- EXCHANGE RATE ----------------
export interface ExchangeRate {
  id: string;
  workspaceId: string;
  fromCurrency: CurrencyCode;
  toCurrency: CurrencyCode;
  rate: string;
  effectiveDate: string;
  createdAt: string;
}

// ---------------- SETTINGS ----------------
export interface AppSettings {
  language: 'uz' | 'ru' | 'en';
  theme: 'light' | 'dark' | 'system';
  sidebarCollapsed: boolean;
  activeWorkspaceId: string | null;
  dateFormat: 'dd.MM.yyyy' | 'yyyy-MM-dd' | 'MM/dd/yyyy';
  numberFormat: 'space' | 'comma' | 'dot';
}
