import type { User as FirebaseUser } from 'firebase/auth';
import type { Timestamp } from 'firebase/firestore';

export interface User extends FirebaseUser {}

export interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  createdAt: Timestamp;
  userId: string;
}

export type NewExpense = Omit<Expense, 'id' | 'createdAt' | 'userId'>;

export interface Wallet {
    id: string;
    balance: number;
    userId: string;
}

export interface LentItem {
    id: string;
    personName: string;
    amount: number;
    createdAt: Timestamp;
    status: 'outstanding' | 'repaid';
    userId: string;
}

export type NewLentItem = Omit<LentItem, 'id' | 'createdAt' | 'userId' | 'status'>;

export interface BorrowedItem {
    id: string;
    personName: string;
    amount: number;
    createdAt: Timestamp;
    status: 'pending_receipt' | 'outstanding' | 'repaid';
    userId: string;
}

export type NewBorrowedItem = Omit<BorrowedItem, 'id' | 'createdAt' | 'userId' | 'status'>;
