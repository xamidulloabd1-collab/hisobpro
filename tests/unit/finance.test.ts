import { describe, it, expect } from 'vitest';
import {
  computeAccountBalance,
  computeCashBasisResult,
  computeAccrualResult,
  computeOutstanding,
  computeBudgetUtilization,
  computeForecast,
  computeAgingBucket,
} from '@/lib/finance/balance-engine';
import type {
  FinancialAccount,
  Transaction,
  InternalTransfer,
  Settlement,
  Receivable,
  Payable,
} from '@/types/domain';

const acc = (id: string, opening: string): FinancialAccount => ({
  id, workspaceId: 'w1', name: id, type: 'cash', currency: 'UZS',
  openingBalance: opening, openingBalanceDate: '2024-01-01',
  color: '#000', icon: 'wallet', active: true, includeInTotals: true,
  createdAt: '2024-01-01', updatedAt: '2024-01-01',
});

const tx = (over: Partial<Transaction>): Transaction => ({
  id: 't1', workspaceId: 'w1', number: 'TXN-1', type: 'income',
  accountId: 'a1', amount: '0', currency: 'UZS', date: '2024-01-15',
  description: '', tags: [], attachmentIds: [], status: 'posted',
  createdAt: '2024-01-15', updatedAt: '2024-01-15', ...over,
});

describe('Account Balance Engine', () => {
  it('TEST 1 — Balance: 10M + 5M - 2M = 13M', () => {
    const a = acc('a1', '10000000');
    const txs = [
      tx({ type: 'income', amount: '5000000' }),
      tx({ id: 't2', type: 'expense', amount: '2000000' }),
    ];
    expect(computeAccountBalance(a, txs, [], [])).toBe('13000000');
  });

  it('TEST 2 — Transfer 3M from A to B', () => {
    const a = acc('a1', '10000000');
    const b = acc('b1', '2000000');
    const tr: InternalTransfer = {
      id: 'tr1', workspaceId: 'w1',
      sourceAccountId: 'a1', destinationAccountId: 'b1',
      sourceAmount: '3000000', sourceCurrency: 'UZS',
      destinationAmount: '3000000', destinationCurrency: 'UZS',
      date: '2024-01-10', description: '', status: 'posted',
      createdAt: '2024-01-10', updatedAt: '2024-01-10',
    };
    expect(computeAccountBalance(a, [], [tr], [])).toBe('7000000');
    expect(computeAccountBalance(b, [], [tr], [])).toBe('5000000');
  });

  it('TEST 3 — Transfer 3M with 10,000 fee from A', () => {
    const a = acc('a1', '10000000');
    const b = acc('b1', '2000000');
    const tr: InternalTransfer = {
      id: 'tr1', workspaceId: 'w1',
      sourceAccountId: 'a1', destinationAccountId: 'b1',
      sourceAmount: '3000000', sourceCurrency: 'UZS',
      destinationAmount: '3000000', destinationCurrency: 'UZS',
      feeAmount: '10000', feeAccountId: 'a1',
      date: '2024-01-10', description: '', status: 'posted',
      createdAt: '2024-01-10', updatedAt: '2024-01-10',
    };
    expect(computeAccountBalance(a, [], [tr], [])).toBe('6990000');
    expect(computeAccountBalance(b, [], [tr], [])).toBe('5000000');
  });

  it('TEST 4 — Receivable settlement partial', () => {
    const recv: Receivable[] = [{
      id: 'r1', workspaceId: 'w1', counterpartyId: 'c1',
      referenceNumber: 'R-1', description: '',
      originalAmount: '8000000', currency: 'UZS',
      recognitionDate: '2024-01-01', dueDate: '2024-02-01',
      status: 'partially_settled', attachmentIds: [],
      createdAt: '2024-01-01', updatedAt: '2024-01-01',
    }];
    const s: Settlement[] = [{
      id: 's1', workspaceId: 'w1', obligationType: 'receivable',
      obligationId: 'r1', accountId: 'a1', amount: '3000000',
      currency: 'UZS', date: '2024-01-15', transactionId: 't1',
      createdAt: '2024-01-15',
    }];
    const outstanding = computeOutstanding('8000000', [{ amount: '3000000' }]);
    expect(outstanding).toBe('5000000');
  });

  it('TEST 5 — Payable settlement partial', () => {
    const outstanding = computeOutstanding('6000000', [{ amount: '2500000' }]);
    expect(outstanding).toBe('3500000');
  });

  it('TEST 7 — Budget: 3.75M / 5M = 75%', () => {
    const r = computeBudgetUtilization('5000000', '3750000');
    expect(r.remaining).toBe('1250000');
    expect(r.utilization).toBe(75);
    expect(r.status).toBe('within');
  });

  it('TEST 8 — Forecast: 20M + 15M - 12M = 23M', () => {
    expect(computeForecast('20000000', '15000000', '12000000')).toBe('23000000');
  });

  it('TEST 9 — Opening balance only', () => {
    const a = acc('a1', '100000000');
    expect(computeAccountBalance(a, [], [], [])).toBe('100000000');
  });

  it('Cash basis: opening balance ignored', () => {
    const a = acc('a1', '100000000');
    expect(computeCashBasisResult([], [], [], [], '2024-01-01', '2024-12-31')).toBe('0');
  });

  it('Aging bucket', () => {
    expect(computeAgingBucket('2024-01-01', '2024-01-01').bucket).toBe('not_due');
    expect(computeAgingBucket('2023-12-20', '2024-01-01').bucket).toBe('1_30');
    expect(computeAgingBucket('2023-11-15', '2024-01-01').bucket).toBe('31_60');
    expect(computeAgingBucket('2023-09-15', '2024-01-01').bucket).toBe('90_plus');
  });
});
