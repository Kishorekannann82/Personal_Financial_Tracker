'use client';

import { useMemo } from 'react';
import { format, getMonth, toDate } from 'date-fns';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Expense } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';

type MonthlyExpenseChartProps = {
  expenses: Expense[];
};

export function MonthlyExpenseChart({ expenses }: MonthlyExpenseChartProps) {
  const monthlyData = useMemo(() => {
    const data = Array.from({ length: 12 }, (_, i) => ({
      name: format(new Date(0, i), 'MMM'),
      total: 0,
    }));

    expenses.forEach(expense => {
      if (expense.createdAt) {
        const month = getMonth(toDate(expense.createdAt.seconds * 1000));
        data[month].total += expense.amount;
      }
    });

    return data;
  }, [expenses]);
  
  return (
    <Card className="bg-gradient-to-br from-card to-muted/10 backdrop-blur-sm">
      <CardHeader>
        <CardTitle>Monthly Expenses (This Year)</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
            <XAxis
              dataKey="name"
              stroke={'hsl(var(--muted-foreground))'}
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke={'hsl(var(--muted-foreground))'}
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `₹${value / 1000}k`}
            />
            <Tooltip
              cursor={{ fill: 'hsl(var(--accent) / 0.2)' }}
              contentStyle={{
                backgroundColor: 'hsl(var(--background))',
                borderColor: 'hsl(var(--border))',
              }}
              formatter={(value: number) => [formatCurrency(value), 'Total']}
            />
            <Bar dataKey="total" fill={'hsl(var(--primary))'} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
