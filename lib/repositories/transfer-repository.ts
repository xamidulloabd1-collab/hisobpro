import { getDB } from '@/lib/storage/db';
import { generateId, nowIso } from '@/lib/utils/ids';
import { logActivity } from '@/lib/storage/activity';
import type { InternalTransfer, CurrencyCode, TransactionStatus } from '@/types/domain';

export interface CreateTransferInput {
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
  status?: TransactionStatus;
}

export class TransferRepository {
  async create(input: CreateTransferInput): Promise<InternalTransfer> {
    const now = nowIso();
    const status: TransactionStatus = input.status ?? 'posted';
    const transfer: InternalTransfer = {
      id: generateId('tr'),
      workspaceId: input.workspaceId,
      sourceAccountId: input.sourceAccountId,
      destinationAccountId: input.destinationAccountId,
      sourceAmount: input.sourceAmount,
      sourceCurrency: input.sourceCurrency,
      destinationAmount: input.destinationAmount,
      destinationCurrency: input.destinationCurrency,
      exchangeRate: input.exchangeRate,
      feeAmount: input.feeAmount,
      feeAccountId: input.feeAccountId,
      date: input.date,
      description: input.description,
      reference: input.reference,
      status,
      createdAt: now,
      updatedAt: now,
    };

    await getDB().transfers.add(transfer);
    await logActivity(
      input.workspaceId,
      'transfer',
      transfer.id,
      'created',
      `Transfer ${transfer.sourceAmount} ${transfer.sourceCurrency} → ${transfer.destinationAmount} ${transfer.destinationCurrency}`
    );
    return transfer;
  }

  async getById(id: string): Promise<InternalTransfer | undefined> {
    return getDB().transfers.get(id);
  }

  async listByWorkspace(workspaceId: string): Promise<InternalTransfer[]> {
    const rows = await getDB().transfers.where('workspaceId').equals(workspaceId).toArray();
    return rows.sort((a, b) => (a.date < b.date ? 1 : -1));
  }

  async void(id: string): Promise<void> {
    await getDB().transfers.update(id, { status: 'voided', updatedAt: nowIso() });
  }

  async delete(id: string): Promise<void> {
    await getDB().transfers.delete(id);
  }
}

export const transferRepository = new TransferRepository();
