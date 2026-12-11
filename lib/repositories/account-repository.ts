import { getDB } from '@/lib/storage/db';
import { generateId, nowIso } from '@/lib/utils/ids';
import { logActivity } from '@/lib/storage/activity';
import type { FinancialAccount, AccountType, CurrencyCode } from '@/types/domain';

export interface CreateAccountInput {
  workspaceId: string;
  name: string;
  type: AccountType;
  currency: CurrencyCode;
  openingBalance: string;
  openingBalanceDate: string;
  color?: string;
  icon?: string;
  description?: string;
  includeInTotals?: boolean;
}

export class AccountRepository {
  async create(input: CreateAccountInput): Promise<FinancialAccount> {
    const now = nowIso();
    const account: FinancialAccount = {
      id: generateId('acc'),
      workspaceId: input.workspaceId,
      name: input.name,
      type: input.type,
      currency: input.currency,
      openingBalance: input.openingBalance,
      openingBalanceDate: input.openingBalanceDate,
      color: input.color ?? '#059669',
      icon: input.icon ?? 'wallet',
      description: input.description,
      active: true,
      includeInTotals: input.includeInTotals ?? true,
      createdAt: now,
      updatedAt: now,
    };
    await getDB().accounts.add(account);
    await logActivity(
      input.workspaceId,
      'account',
      account.id,
      'created',
      `Account "${account.name}" created with opening ${account.openingBalance} ${account.currency}`
    );
    return account;
  }

  async getById(id: string): Promise<FinancialAccount | undefined> {
    return getDB().accounts.get(id);
  }

  async listByWorkspace(workspaceId: string): Promise<FinancialAccount[]> {
    return getDB().accounts
      .where('workspaceId')
      .equals(workspaceId)
      .sortBy('createdAt');
  }

  async listActive(workspaceId: string): Promise<FinancialAccount[]> {
    const all = await this.listByWorkspace(workspaceId);
    return all.filter((a) => a.active);
  }

  async update(id: string, patch: Partial<FinancialAccount>): Promise<void> {
    await getDB().accounts.update(id, { ...patch, updatedAt: nowIso() });
  }

  async archive(id: string): Promise<void> {
    await this.update(id, { active: false });
  }

  async restore(id: string): Promise<void> {
    await this.update(id, { active: true });
  }

  async delete(id: string): Promise<void> {
    await getDB().accounts.delete(id);
  }
}

export const accountRepository = new AccountRepository();
