export type Role = 'ADMIN' | 'STAFF' | 'CUSTOMER';
export interface User { id: string; name: string; email: string; role: Role; status: string }
export type AccountType = 'SAVINGS' | 'CURRENT' | 'BUSINESS';
export interface Account {
  id: string; accountNumber: string; type: AccountType; status: 'ACTIVE' | 'FROZEN'; balance: string;
  dailyTransferLimit: string; maxSingleTransaction: string; minimumBalance: string;
}
export type TxType = 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER' | 'LOAN_DISBURSEMENT' | 'LOAN_REPAYMENT';
export type TxStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REVERSED';
export interface Party { accountNumber: string; name?: string }
export interface Transaction {
  id: string; reference: string; type: TxType; status: TxStatus; amount: string; fee: string;
  description: string | null; createdAt: string; direction: 'IN' | 'OUT' | 'INTERNAL' | null;
  sender: Party | null; receiver: Party | null; balanceAfter: string | null;
}
export interface Paginated<T> { data: T[]; meta: { page: number; limit: number; total: number; pages: number } }
export interface TxQuery { q?: string; type?: string; from?: string; to?: string; accountId?: string; page?: number; limit?: number }
export interface Summary { totalIn: string; totalOut: string; monthly: { month: string; in: number; out: number }[]; byType: { type: string; count: number }[] }
export interface TransferInput { fromAccountId: string; toAccountNumber: string; amount: number; description?: string; pin: string; idempotencyKey: string }
