import { describe, it, expect, beforeAll } from 'vitest';
import 'fake-indexeddb/auto';
import { workspaceRepository } from '@/lib/repositories/workspace-repository';
import { accountRepository } from '@/lib/repositories/account-repository';
import { transactionRepository } from '@/lib/repositories/transaction-repository';
import { getDB } from '@/lib/storage/db';
import { computeAccountBalance } from '@/lib/finance/balance-engine';

describe('Repository + DB integration', () => {
  beforeAll(async () => {
    // IndexedDB fake is auto-initialized by 'fake-indexeddb/auto'
    await getDB().open();
  });

  it('creates a workspace and auto-seeds categories', async () => {
    const ws = await workspaceRepository.create({
      name: 'Test WS',
      businessName: 'Test Biz',
      businessType: 'retail',
      baseCurrency: 'UZS',
      timezone: 'Asia/Tashkent',
      financialYearStart: 1,
    });
    expect(ws.id).toBeTruthy();
    expect(ws.name).toBe('Test WS');

    const cats = await getDB().categories.where('workspaceId').equals(ws.id).toArray();
    // 8 income + 14 expense = 22
    expect(cats.length).toBe(22);
    expect(cats.filter(c => c.type === 'income').length).toBe(8);
    expect(cats.filter(c => c.type === 'expense').length).toBe(14);
  });

  it('creates accounts and computes balance from transactions', async () => {
    const ws = await workspaceRepository.create({
      name: 'Balance Test',
      businessName: 'BT',
      businessType: 'service',
      baseCurrency: 'UZS',
      timezone: 'Asia/Tashkent',
      financialYearStart: 1,
    });

    const acc = await accountRepository.create({
      workspaceId: ws.id,
      name: 'Kassa',
      type: 'cash',
      currency: 'UZS',
      openingBalance: '10000000',
      openingBalanceDate: '2024-01-01',
    });

    await transactionRepository.create({
      workspaceId: ws.id,
      type: 'income',
      accountId: acc.id,
      amount: '5000000',
      currency: 'UZS',
      date: '2024-01-15',
      description: 'Sotuv',
    });

    await transactionRepository.create({
      workspaceId: ws.id,
      type: 'expense',
      accountId: acc.id,
      amount: '2000000',
      currency: 'UZS',
      date: '2024-01-16',
      description: 'Ijara',
    });

    const txs = await transactionRepository.listByWorkspace(ws.id);
    const balance = computeAccountBalance(acc, txs, [], []);
    expect(balance).toBe('13000000');
  });

  it('voided transactions are excluded from balance', async () => {
    const ws = await workspaceRepository.create({
      name: 'Void Test',
      businessName: 'VT',
      businessType: 'service',
      baseCurrency: 'UZS',
      timezone: 'Asia/Tashkent',
      financialYearStart: 1,
    });
    const acc = await accountRepository.create({
      workspaceId: ws.id,
      name: 'Bank',
      type: 'bank',
      currency: 'UZS',
      openingBalance: '0',
      openingBalanceDate: '2024-01-01',
    });
    const t = await transactionRepository.create({
      workspaceId: ws.id,
      type: 'income',
      accountId: acc.id,
      amount: '1000000',
      currency: 'UZS',
      date: '2024-01-15',
      description: 'Test',
    });
    await transactionRepository.void(t.id, 'Xato');
    const txs = await transactionRepository.listByWorkspace(ws.id);
    const balance = computeAccountBalance(acc, txs, [], []);
    expect(balance).toBe('0');
  });
});
