import { getDB } from '@/lib/storage/db';
import { generateId, nowIso } from '@/lib/utils/ids';
import { logActivity } from '@/lib/storage/activity';
import type { Receivable, CurrencyCode } from '@/types/domain';

export interface CreateReceivableInput {
  workspaceId: string;
  counterpartyId?: string;
  referenceNumber: string;
  description: string;
  originalAmount: string;
  currency: CurrencyCode;
  recognitionDate: string;
  dueDate: string;
  notes?: string;
}

export class ReceivableRepository {
  async create(input: CreateReceivableInput): Promise<Receivable> {
    const now = nowIso();
    const recv: Receivable = {
      id: generateId('recv'),
      workspaceId: input.workspaceId,
      counterpartyId: input.counterpartyId ?? '',
      referenceNumber: input.referenceNumber,
      description: input.description,
      originalAmount: input.originalAmount,
      currency: input.currency,
      recognitionDate: input.recognitionDate,
      dueDate: input.dueDate,
      status: 'outstanding',
      notes: input.notes,
      attachmentIds: [],
      createdAt: now,
      updatedAt: now,
    };
    await getDB().receivables.add(recv);
    await logActivity(input.workspaceId, 'receivable', recv.id, 'created',
      `Receivable ${recv.originalAmount} ${recv.currency} — ${recv.description}`);
    return recv;
  }

  async listByWorkspace(workspaceId: string): Promise<Receivable[]> {
    const rows = await getDB().receivables.where('workspaceId').equals(workspaceId).toArray();
    return rows.sort((a, b) => (a.dueDate < b.dueDate ? 1 : -1));
  }

  async getById(id: string): Promise<Receivable | undefined> {
    return getDB().receivables.get(id);
  }

  async updateStatus(id: string, status: Receivable['status']): Promise<void> {
    await getDB().receivables.update(id, { status, updatedAt: nowIso() });
  }

  async delete(id: string): Promise<void> {
    await getDB().receivables.delete(id);
  }
}

export const receivableRepository = new ReceivableRepository();
