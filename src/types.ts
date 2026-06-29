/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type View = 'dashboard' | 'movements' | 'detail' | 'register' | 'registerIncome';

export interface Category {
  name: string;
  iconName: string;
  color: string;
}

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
  iconName: string;
  type?: 'income' | 'expense';
  paymentMethod?: string;
  observations?: string;
}

export interface DailyExpense {
  day: number;
  amount: number;
}

export interface BudgetSummary {
  monthlyBudget: number;
  totalSpent: number;
  availableBalance: number;
}
