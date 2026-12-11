import { getDB } from '@/lib/storage/db';
import { generateId, nowIso } from '@/lib/utils/ids';
import type { Workspace, FinancialAccount, FinancialCategory } from '@/types/domain';

export interface CreateWorkspaceInput {
  name: string;
  businessName: string;
  businessType: string;
  baseCurrency: Workspace['baseCurrency'];
  timezone: string;
  financialYearStart: number;
}

const DEFAULT_INCOME_CATEGORIES = [
  'Mahsulot sotish', 'Xizmat ko‘rsatish', 'Obuna daromadi',
  'Ijara daromadi', 'Komissiya daromadi', 'Reklama daromadi',
  'Konsalting daromadi', 'Boshqa operatsion daromad',
];

const DEFAULT_EXPENSE_CATEGORIES = [
  'Ijara', 'Ish haqi', 'Kommunal to‘lovlar', 'Internet',
  'Reklama', 'Transport', 'Xom ashyo', 'Uskunalar',
  'Dasturiy ta’minot', 'Ofis jihozlari', 'Texnik xizmat',
  'Yetkazib berish', 'Professional xizmatlar', 'Boshqa operatsion xarajatlar',
];

export class WorkspaceRepository {
  async create(input: CreateWorkspaceInput): Promise<Workspace> {
    const db = getDB();
    const id = generateId('ws');
    const now = nowIso();
    const workspace: Workspace = {
      id,
      name: input.name,
      businessName: input.businessName,
      businessType: input.businessType,
      baseCurrency: input.baseCurrency,
      timezone: input.timezone,
      financialYearStart: input.financialYearStart,
      reportingPreferences: {
        cashBasisDefault: true,
        showEstimates: true,
      },
      createdAt: now,
      updatedAt: now,
      archived: false,
    };

    await db.transaction('rw', db.workspaces, db.categories, async () => {
      await db.workspaces.add(workspace);

      const cats: FinancialCategory[] = [
        ...DEFAULT_INCOME_CATEGORIES.map((name, i) => ({
          id: generateId('cat'),
          workspaceId: id,
          name,
          type: 'income' as const,
          color: '#10B981',
          active: true,
          order: i,
          createdAt: now,
          updatedAt: now,
        })),
        ...DEFAULT_EXPENSE_CATEGORIES.map((name, i) => ({
          id: generateId('cat'),
          workspaceId: id,
          name,
          type: 'expense' as const,
          color: '#EF4444',
          active: true,
          order: i,
          createdAt: now,
          updatedAt: now,
        })),
      ];
      await db.categories.bulkAdd(cats);
    });

    return workspace;
  }

  async getById(id: string): Promise<Workspace | undefined> {
    return getDB().workspaces.get(id);
  }

  async listAll(): Promise<Workspace[]> {
    return getDB().workspaces.orderBy('createdAt').toArray();
  }

  async update(id: string, patch: Partial<Workspace>): Promise<void> {
    await getDB().workspaces.update(id, { ...patch, updatedAt: nowIso() });
  }

  async archive(id: string): Promise<void> {
    await getDB().workspaces.update(id, { archived: true, updatedAt: nowIso() });
  }

  async delete(id: string): Promise<void> {
    const db = getDB();
    await db.transaction(
      'rw',
      [
        db.workspaces, db.accounts, db.categories, db.transactions,
        db.transfers, db.counterparties, db.receivables, db.payables,
        db.settlements, db.budgets, db.recurringRules, db.projects,
        db.exchangeRates, db.notifications, db.activities, db.attachments,
      ],
      async () => {
        await Promise.all([
          db.accounts.where('workspaceId').equals(id).delete(),
          db.categories.where('workspaceId').equals(id).delete(),
          db.transactions.where('workspaceId').equals(id).delete(),
          db.transfers.where('workspaceId').equals(id).delete(),
          db.counterparties.where('workspaceId').equals(id).delete(),
          db.receivables.where('workspaceId').equals(id).delete(),
          db.payables.where('workspaceId').equals(id).delete(),
          db.settlements.where('workspaceId').equals(id).delete(),
          db.budgets.where('workspaceId').equals(id).delete(),
          db.recurringRules.where('workspaceId').equals(id).delete(),
          db.projects.where('workspaceId').equals(id).delete(),
          db.exchangeRates.where('workspaceId').equals(id).delete(),
          db.notifications.where('workspaceId').equals(id).delete(),
          db.activities.where('workspaceId').equals(id).delete(),
          db.attachments.where('workspaceId').equals(id).delete(),
        ]);
        await db.workspaces.delete(id);
      }
    );
  }
}

export const workspaceRepository = new WorkspaceRepository();
