'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { AddExpenseForm } from '@/components/dashboard/add-expense-form';
import { useExpenses } from '@/lib/hooks/use-expenses';
import { ExpenseSummaryCards } from '@/components/dashboard/expense-summary-cards';
import { DailyExpenseChart } from '@/components/dashboard/daily-expense-chart';
import { CategoryPieChart } from '@/components/dashboard/category-pie-chart';
import { MonthlyExpenseChart } from '@/components/dashboard/monthly-expense-chart';
import { RecentExpenses } from '@/components/dashboard/recent-expenses';
import { WalletManager } from '@/components/dashboard/wallet-manager';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { BorrowLendManager } from '@/components/dashboard/borrow-lend-manager';
import { useWallet } from '@/lib/hooks/use-wallet';

export default function DashboardPage() {
  const { expenses, addExpense, loading: expensesLoading } = useExpenses();
  const { wallet, loading: walletLoading } = useWallet();
  const [isAddExpenseOpen, setAddExpenseOpen] = useState(false);

  const totalExpenses = expenses.reduce(
    (acc, expense) => acc + expense.amount,
    0
  );

  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <Tabs defaultValue="dashboard">
        <TabsList className="mb-6 grid h-auto w-full grid-cols-1 gap-y-1 sm:h-10 sm:grid-cols-3">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="wallet">Wallet</TabsTrigger>
          <TabsTrigger value="borrow_lend">Borrow & Lend</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-12">
              <ExpenseSummaryCards expenses={expenses} />
            </div>

            <div className="lg:col-span-8">
              <DailyExpenseChart expenses={expenses} />
            </div>

            <div className="lg:col-span-4">
              <CategoryPieChart expenses={expenses} />
            </div>

            <div className="lg:col-span-7">
              <MonthlyExpenseChart expenses={expenses} />
            </div>
            
            <div className="lg:col-span-5">
              <RecentExpenses expenses={expenses.slice(0, 5)} />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="wallet">
          <WalletManager totalExpenses={totalExpenses} />
        </TabsContent>

        <TabsContent value="borrow_lend">
          <BorrowLendManager />
        </TabsContent>
      </Tabs>

      <Dialog open={isAddExpenseOpen} onOpenChange={setAddExpenseOpen}>
        <DialogTrigger asChild>
          <Button
            aria-label="Add Expense"
            className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg"
          >
            <Plus className="h-8 w-8" />
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Expense</DialogTitle>
          </DialogHeader>
          <AddExpenseForm
            addExpense={addExpense}
            onExpenseAdded={() => setAddExpenseOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
