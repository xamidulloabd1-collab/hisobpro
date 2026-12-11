import { getDB } from '@/lib/storage/db';
import { generateId, nowIso } from '@/lib/utils/ids';
import { logActivity } from '@/lib/storage/activity';
import type { Payable, CurrencyCode } from '@/types/domain';

export interface CreatePayableInput {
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

export class PayableRepository {
  async create(input: CreatePayableInput): Promise<Payable> {
    const now = nowIso();
    const pay: Payable = {
      id: generateId('pay'),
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
    await getDB().payables.add(pay);
    await logActivity(input.workspaceId, 'payable', pay.id, 'created',
      `Payable ${pay.originalAmount} ${pay.currency} — ${pay.description}`);
    return pay;
  }

  async listByWorkspace(workspaceId: string): Promise<Payable[]> {
    const rows = await getDB().payables.where('workspaceId').equals(workspaceId).toArray();
    return rows.sort((a, b) => (a.dueDate < b.dueDate ? 1 : -1));
  }

  async getById(id: string): Promise<Payable | undefined> {
    return getDB().payables.get(id);
  }

  async updateStatus(id: string, status: Payable['status']): Promise<void> {
    await getDB().payables.update(id, { status, updatedAt: nowIso() });
  }

  async delete(id: string): Promise<void> {
    await getDB().payables.delete(id);
  }
}

export const payableRepository = new PayableRepository();
