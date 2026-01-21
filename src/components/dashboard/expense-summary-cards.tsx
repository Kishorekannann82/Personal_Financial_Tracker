'use client';

import { DollarSign, IndianRupee, TrendingUp, Calendar, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import type { Expense } from '@/lib/types';
import { useMemo } from 'react';
import { isToday, isThisWeek, isThisMonth, isThisYear, parseISO, toDate } from 'date-fns';
import { AnimatedCounter } from './animated-counter';

type ExpenseSummaryCardsProps = {
  expenses: Expense[];
};

export function ExpenseSummaryCards({ expenses }: ExpenseSummaryCardsProps) {
  const { today, week, month, year } = useMemo(() => {
    let today = 0, week = 0, month = 0, year = 0;

    expenses.forEach(expense => {
      if (expense.createdAt) {
        // Firebase Timestamps can be seconds and nanoseconds.
        const expenseDate = toDate(expense.createdAt.seconds * 1000);
        
        if (isToday(expenseDate)) today += expense.amount;
        if (isThisWeek(expenseDate, { weekStartsOn: 1 })) week += expense.amount;
        if (isThisMonth(expenseDate)) month += expense.amount;
        if (isThisYear(expenseDate)) year += expense.amount;
      }
    });

    return { today, week, month, year };
  }, [expenses]);
  
  const summaryData = [
    { title: "Today's Spend", value: today, icon: Zap, description: "Total expenses for today" },
    { title: "This Week", value: week, icon: Calendar, description: "Total expenses for this week" },
    { title: "This Month", value: month, icon: TrendingUp, description: "Total expenses for this month" },
    { title: "This Year", value: year, icon: DollarSign, description: "Total expenses for this year" },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {summaryData.map((item, index) => (
        <Card key={index} className="bg-card/70 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{item.title}</CardTitle>
            <item.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹<AnimatedCounter value={item.value} />
            </div>
            <p className="text-xs text-muted-foreground">{item.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
