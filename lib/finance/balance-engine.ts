import { Decimal } from 'decimal.js';
import type {
  Transaction,
  InternalTransfer,
  FinancialAccount,
  Settlement,
  Receivable,
  Payable,
} from '@/types/domain';
import { toDecimal, safePercent } from './money';

/**
 * Account balance as of a specific date.
 * Opening + Income - Expense + IncomingTransfers - OutgoingTransfers
 * + ReceivableSettlements - PayableSettlements
 * + CapitalContributions - OwnerWithdrawals + Adjustments
 */
export function computeAccountBalance(
  account: FinancialAccount,
  transactions: Transaction[],
  transfers: InternalTransfer[],
  settlements: Settlement[],
  asOfDate?: string
): string {
  const asOf = asOfDate ? new Date(asOfDate).getTime() : null;
  const openingTime = new Date(account.openingBalanceDate).getTime();

  if (asOf !== null && openingTime > asOf) return '0';

  let balance = toDecimal(account.openingBalance);

  const within = (dateStr: string) => {
    if (asOf === null) return true;
    return new Date(dateStr).getTime() <= asOf;
  };

  for (const tx of transactions) {
    if (tx.status !== 'posted') continue;
    if (tx.voidedAt) continue;
    if (tx.accountId !== account.id) continue;
    if (!within(tx.date)) continue;

    switch (tx.type) {
      case 'income':
      case 'expense_refund':
      case 'capital_contribution':
      case 'financing_receipt':
        balance = balance.plus(tx.amount);
        break;
      case 'expense':
      case 'income_refund':
      case 'owner_withdrawal':
      case 'financing_repayment':
        balance = balance.minus(tx.amount);
        break;
      case 'balance_adjustment':
        balance = balance.plus(tx.amount);
        break;
      case 'receivable_settlement':
      case 'payable_settlement':
      case 'transfer':
        // handled via settlements / transfers lists
        break;
    }
  }

  for (const tr of transfers) {
    if (tr.status !== 'posted') continue;
    if (!within(tr.date)) continue;

    if (tr.sourceAccountId === account.id) {
      balance = balance.minus(tr.sourceAmount);
      if (tr.feeAmount && tr.feeAccountId === account.id) {
        balance = balance.minus(tr.feeAmount);
      }
    }
    if (tr.destinationAccountId === account.id) {
      balance = balance.plus(tr.destinationAmount);
    }
  }

  for (const s of settlements) {
    if (!within(s.date)) continue;
    if (s.accountId !== account.id) continue;
    if (s.obligationType === 'receivable') {
      balance = balance.plus(s.amount);
    } else {
      balance = balance.minus(s.amount);
    }
  }

  return balance.toFixed();
}

/**
 * Cash-basis result: operating cash in - operating cash out.
 * Excludes transfers, opening balances, capital, owner withdrawals, loans.
 */
export function computeCashBasisResult(
  transactions: Transaction[],
  settlements: Settlement[],
  receivables: Pick<Receivable, 'id' | 'recognitionDate'>[],
  payables: Pick<Payable, 'id' | 'recognitionDate'>[],
  from: string,
  to: string
): string {
  const fromT = new Date(from).getTime();
  const toT = new Date(to).getTime();
  const inRange = (d: string) => {
    const t = new Date(d).getTime();
    return t >= fromT && t <= toT;
  };

  let result = new Decimal(0);

  for (const tx of transactions) {
    if (tx.status !== 'posted' || tx.voidedAt) continue;
    if (!inRange(tx.date)) continue;
    if (tx.type === 'income') result = result.plus(tx.amount);
    else if (tx.type === 'expense') result = result.minus(tx.amount);
    else if (tx.type === 'income_refund') result = result.minus(tx.amount);
    else if (tx.type === 'expense_refund') result = result.plus(tx.amount);
  }

  for (const s of settlements) {
    if (!inRange(s.date)) continue;
    if (s.obligationType === 'receivable') {
      if (receivables.some((r) => r.id === s.obligationId)) {
        result = result.plus(s.amount);
      }
    } else {
      if (payables.some((p) => p.id === s.obligationId)) {
        result = result.minus(s.amount);
      }
    }
  }

  return result.toFixed();
}

/**
 * Accrual-based management result: recognized revenue - recognized expenses.
 * Revenue = posted operating income + posted operating receivables.
 * Expenses = posted operating expenses + posted operating payables.
 */
export function computeAccrualResult(
  transactions: Transaction[],
  receivables: Pick<Receivable, 'originalAmount' | 'status' | 'recognitionDate'>[],
  payables: Pick<Payable, 'originalAmount' | 'status' | 'recognitionDate'>[],
  from: string,
  to: string
): string {
  const fromT = new Date(from).getTime();
  const toT = new Date(to).getTime();
  const inRange = (d: string) => {
    const t = new Date(d).getTime();
    return t >= fromT && t <= toT;
  };

  let result = new Decimal(0);

  for (const tx of transactions) {
    if (tx.status !== 'posted' || tx.voidedAt) continue;
    if (!inRange(tx.date)) continue;
    if (tx.type === 'income') result = result.plus(tx.amount);
    else if (tx.type === 'expense') result = result.minus(tx.amount);
    else if (tx.type === 'income_refund') result = result.minus(tx.amount);
    else if (tx.type === 'expense_refund') result = result.plus(tx.amount);
  }

  for (const r of receivables) {
    if (r.status === 'draft' || r.status === 'cancelled') continue;
    if (!inRange(r.recognitionDate)) continue;
    result = result.plus(r.originalAmount);
  }

  for (const p of payables) {
    if (p.status === 'draft' || p.status === 'cancelled') continue;
    if (!inRange(p.recognitionDate)) continue;
    result = result.minus(p.originalAmount);
  }

  return result.toFixed();
}

/**
 * Outstanding amount for an obligation.
 */
export function computeOutstanding(
  originalAmount: string,
  settlements: { amount: string }[],
  adjustments: { amount: string }[] = [],
  reversals: { amount: string }[] = []
): string {
  let outstanding = toDecimal(originalAmount);
  for (const s of settlements) outstanding = outstanding.minus(s.amount);
  for (const a of adjustments) outstanding = outstanding.minus(a.amount);
  for (const r of reversals) outstanding = outstanding.plus(r.amount);
  if (outstanding.isNegative()) return '0';
  return outstanding.toFixed();
}

/**
 * Aging buckets
 */
export type AgingBucket = 'not_due' | '1_30' | '31_60' | '61_90' | '90_plus';

export function computeAgingBucket(dueDate: string, asOfDate: string): {
  bucket: AgingBucket;
  daysOverdue: number;
} {
  const due = new Date(dueDate).getTime();
  const asOf = new Date(asOfDate).getTime();
  const diffDays = Math.floor((asOf - due) / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return { bucket: 'not_due', daysOverdue: 0 };
  if (diffDays <= 30) return { bucket: '1_30', daysOverdue: diffDays };
  if (diffDays <= 60) return { bucket: '31_60', daysOverdue: diffDays };
  if (diffDays <= 90) return { bucket: '61_90', daysOverdue: diffDays };
  return { bucket: '90_plus', daysOverdue: diffDays };
}

/**
 * Budget utilization
 */
export function computeBudgetUtilization(
  planned: string,
  actual: string,
  alertThreshold = 80
): {
  remaining: string;
  utilization: number;
  status: 'within' | 'approaching' | 'reached' | 'over';
} {
  const p = toDecimal(planned);
  const a = toDecimal(actual);
  const remaining = p.minus(a);
  if (p.isZero()) {
    return { remaining: remaining.toFixed(), utilization: 0, status: 'reached' };
  }
  const util = a.dividedBy(p).times(100).toNumber();
  let status: 'within' | 'approaching' | 'reached' | 'over' = 'within';
  if (util > 100) status = 'over';
  else if (util >= 100) status = 'reached';
  else if (util >= alertThreshold) status = 'approaching';
  return {
    remaining: remaining.toFixed(),
    utilization: Math.round(util * 100) / 100,
    status,
  };
}

/**
 * Cash flow forecast
 */
export function computeForecast(
  startingBalance: string,
  projectedInflows: string,
  projectedOutflows: string
): string {
  return toDecimal(startingBalance)
    .plus(projectedInflows)
    .minus(projectedOutflows)
    .toFixed();
}

/**
 * Growth percentage (safe)
 */
export function computeGrowth(current: string, previous: string): number | null {
  return safePercent(toDecimal(current).minus(previous).toFixed(), previous);
}
