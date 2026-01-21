'use client';

import { useMemo } from 'react';
import { subDays, format, toDate } from 'date-fns';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Expense } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';

type DailyExpenseChartProps = {
  expenses: Expense[];
};

export function DailyExpenseChart({ expenses }: DailyExpenseChartProps) {
  const dailyData = useMemo(() => {
    const last30Days = Array.from({ length: 30 }, (_, i) => subDays(new Date(), i)).reverse();
    
    const aggregatedData = last30Days.map(day => {
      const formattedDate = format(day, 'MMM d');
      const total = expenses
        .filter(e => e.createdAt && format(toDate(e.createdAt.seconds * 1000), 'MMM d') === formattedDate)
        .reduce((sum, e) => sum + e.amount, 0);
      return { date: formattedDate, total };
    });

    return aggregatedData;
  }, [expenses]);

  return (
    <Card className="bg-gradient-to-br from-card to-muted/10 backdrop-blur-sm">
      <CardHeader>
        <CardTitle>Daily Expenses (Last 30 Days)</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={dailyData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
            <XAxis
              dataKey="date"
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
              contentStyle={{
                backgroundColor: 'hsl(var(--background))',
                borderColor: 'hsl(var(--border))',
              }}
              formatter={(value: number) => [formatCurrency(value), 'Total']}
            />
            <Line
              type="monotone"
              dataKey="total"
              stroke={'hsl(var(--primary))'}
              strokeWidth={2}
              dot={{ r: 4, fill: 'hsl(var(--primary))' }}
              activeDot={{ r: 6, fill: 'hsl(var(--primary))' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
