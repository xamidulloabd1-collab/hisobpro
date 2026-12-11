import { getDB } from '@/lib/storage/db';
import { generateId, nowIso } from '@/lib/utils/ids';
import { logActivity } from '@/lib/storage/activity';
import type {
  Transaction,
  TransactionType,
  TransactionStatus,
  CurrencyCode,
} from '@/types/domain';

export interface CreateTransactionInput {
  workspaceId: string;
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
  tags?: string[];
  attachmentIds?: string[];
  linkedObligationId?: string;
  recurringRuleId?: string;
  status?: TransactionStatus;
}

export class TransactionRepository {
  async create(input: CreateTransactionInput): Promise<Transaction> {
    const db = getDB();
    const now = nowIso();
    const id = generateId('tx');
    const count = await db.transactions
      .where('workspaceId')
      .equals(input.workspaceId)
      .count();
    const number = `TXN-${String(count + 1).padStart(5, '0')}`;
    const status: TransactionStatus = input.status ?? 'posted';

    const transaction: Transaction = {
      id,
      workspaceId: input.workspaceId,
      number,
      type: input.type,
      accountId: input.accountId,
      categoryId: input.categoryId,
      counterpartyId: input.counterpartyId,
      amount: input.amount,
      currency: input.currency,
      date: input.date,
      description: input.description,
      reference: input.reference,
      paymentMethod: input.paymentMethod,
      projectId: input.projectId,
      tags: input.tags ?? [],
      attachmentIds: input.attachmentIds ?? [],
      linkedObligationId: input.linkedObligationId,
      recurringRuleId: input.recurringRuleId,
      status,
      createdAt: now,
      updatedAt: now,
      postedAt: status === 'posted' ? now : undefined,
    };

    await db.transactions.add(transaction);
    await logActivity(
      input.workspaceId,
      'transaction',
      id,
      status === 'posted' ? 'posted' : 'created',
      `${transaction.type} ${transaction.amount} ${transaction.currency} — ${transaction.description}`
    );
    return transaction;
  }

  async getById(id: string): Promise<Transaction | undefined> {
    return getDB().transactions.get(id);
  }

  async listByWorkspace(
    workspaceId: string,
    opts?: { from?: string; to?: string; type?: TransactionType; accountId?: string }
  ): Promise<Transaction[]> {
    const db = getDB();
    let col = db.transactions.where('workspaceId').equals(workspaceId);
    const rows = await col.toArray();
    let filtered = rows;
    if (opts?.from) filtered = filtered.filter((t) => t.date >= opts.from!);
    if (opts?.to) filtered = filtered.filter((t) => t.date <= opts.to!);
    if (opts?.type) filtered = filtered.filter((t) => t.type === opts.type);
    if (opts?.accountId) filtered = filtered.filter((t) => t.accountId === opts.accountId);
    return filtered.sort((a, b) => (a.date < b.date ? 1 : -1));
  }

  async update(id: string, patch: Partial<Transaction>): Promise<void> {
    await getDB().transactions.update(id, { ...patch, updatedAt: nowIso() });
  }

  async post(id: string): Promise<void> {
    await this.update(id, { status: 'posted', postedAt: nowIso() });
  }

  async void(id: string, reason: string): Promise<void> {
    const now = nowIso();
    await this.update(id, {
      status: 'voided',
      voidedAt: now,
      voidReason: reason,
    });
  }

  async deleteDraft(id: string): Promise<void> {
    const tx = await this.getById(id);
    if (!tx) return;
    if (tx.status !== 'draft') {
      throw new Error('Faqat qoralama tranzaksiyalarni o‘chirish mumkin');
    }
    await getDB().transactions.delete(id);
  }
}

export const transactionRepository = new TransactionRepository();
