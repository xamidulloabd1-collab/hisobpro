import { getDB } from '@/lib/storage/db';
import { generateId, nowIso } from '@/lib/utils/ids';
import { logActivity } from '@/lib/storage/activity';
import type { Budget, CurrencyCode } from '@/types/domain';

export interface CreateBudgetInput {
  workspaceId: string;
  name: string;
  scope: Budget['scope'];
  categoryId?: string;
  accountId?: string;
  projectId?: string;
  plannedAmount: string;
  currency: CurrencyCode;
  startDate: string;
  endDate: string;
  alertThreshold?: number;
  reportingBasis?: 'cash' | 'accrual';
}

export class BudgetRepository {
  async create(input: CreateBudgetInput): Promise<Budget> {
    const now = nowIso();
    const budget: Budget = {
      id: generateId('bdg'),
      workspaceId: input.workspaceId,
      name: input.name,
      scope: input.scope,
      categoryId: input.categoryId,
      accountId: input.accountId,
      projectId: input.projectId,
      plannedAmount: input.plannedAmount,
      currency: input.currency,
      startDate: input.startDate,
      endDate: input.endDate,
      alertThreshold: input.alertThreshold ?? 80,
      reportingBasis: input.reportingBasis ?? 'cash',
      active: true,
      createdAt: now,
      updatedAt: now,
    };
    await getDB().budgets.add(budget);
    await logActivity(input.workspaceId, 'budget', budget.id, 'created',
      `Budget "${budget.name}" ${budget.plannedAmount} ${budget.currency}`);
    return budget;
  }

  async listByWorkspace(workspaceId: string): Promise<Budget[]> {
    return getDB().budgets.where('workspaceId').equals(workspaceId).toArray();
  }

  async delete(id: string): Promise<void> {
    await getDB().budgets.delete(id);
  }
}

export const budgetRepository = new BudgetRepository();
