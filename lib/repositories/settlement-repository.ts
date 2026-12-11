import { getDB } from '@/lib/storage/db';
import { generateId, nowIso } from '@/lib/utils/ids';
import { logActivity } from '@/lib/storage/activity';
import type { Settlement, CurrencyCode } from '@/types/domain';
import { computeOutstanding } from '@/lib/finance/balance-engine';

export interface RecordSettlementInput {
  workspaceId: string;
  obligationType: 'receivable' | 'payable';
  obligationId: string;
  accountId: string;
  amount: string;
  currency: CurrencyCode;
  date: string;
  description?: string;
}

export class SettlementRepository {
  async record(input: RecordSettlementInput): Promise<Settlement> {
    const db = getDB();

    // Load obligation
    const obligation =
      input.obligationType === 'receivable'
        ? await db.receivables.get(input.obligationId)
        : await db.payables.get(input.obligationId);

    if (!obligation) throw new Error('Obligation topilmadi');

    // Compute current outstanding
    const existingSettlements = await db.settlements
      .where('obligationId')
      .equals(input.obligationId)
      .toArray();
    const outstanding = computeOutstanding(
      obligation.originalAmount,
      existingSettlements.map((s) => ({ amount: s.amount }))
    );

    const numAmount = Number(input.amount);
    const numOutstanding = Number(outstanding);

    if (isNaN(numAmount) || numAmount <= 0) {
      throw new Error("Summa musbat bo'lishi kerak");
    }
    if (numAmount > numOutstanding) {
      throw new Error('Summa qoldiqdan oshmasligi kerak');
    }

    const now = nowIso();
    const settlement: Settlement = {
      id: generateId('stl'),
      workspaceId: input.workspaceId,
      obligationType: input.obligationType,
      obligationId: input.obligationId,
      accountId: input.accountId,
      amount: input.amount,
      currency: input.currency,
      date: input.date,
      description: input.description,
      transactionId: generateId('tx'),
      createdAt: now,
    };

    // Atomic write: settlement + update obligation status
    await db.transaction(
      'rw',
      [db.settlements, db.receivables, db.payables],
      async () => {
        await db.settlements.add(settlement);

        const newOutstanding = numOutstanding - numAmount;
        const newStatus =
          newOutstanding === 0 ? 'settled' : 'partially_settled';

        if (input.obligationType === 'receivable') {
          await db.receivables.update(input.obligationId, {
            status: newStatus,
            updatedAt: now,
          });
        } else {
          await db.payables.update(input.obligationId, {
            status: newStatus,
            updatedAt: now,
          });
        }
      }
    );

    await logActivity(input.workspaceId, 'settlement', settlement.id, 'recorded',
      `${input.obligationType} settlement ${input.amount} ${input.currency}`);
    return settlement;
  }

  async listByObligation(obligationId: string): Promise<Settlement[]> {
    return getDB().settlements.where('obligationId').equals(obligationId).toArray();
  }

  async listByWorkspace(workspaceId: string): Promise<Settlement[]> {
    return getDB().settlements.where('workspaceId').equals(workspaceId).toArray();
  }
}

export const settlementRepository = new SettlementRepository();
