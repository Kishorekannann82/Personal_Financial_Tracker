'use client';

import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Expense } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { EXPENSE_CATEGORIES } from '@/lib/constants';

type CategoryPieChartProps = {
  expenses: Expense[];
};

const COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
];

export function CategoryPieChart({ expenses }: CategoryPieChartProps) {
  const categoryData = useMemo(() => {
    const dataMap = new Map<string, number>();
    EXPENSE_CATEGORIES.forEach(cat => dataMap.set(cat, 0));

    expenses.forEach(expense => {
      if (dataMap.has(expense.category)) {
        dataMap.set(expense.category, dataMap.get(expense.category)! + expense.amount);
      }
    });

    return Array.from(dataMap)
      .map(([name, value]) => ({ name, value }))
      .filter(item => item.value > 0)
      .sort((a,b) => b.value - a.value);

  }, [expenses]);
  
  if (categoryData.length === 0) {
    return (
        <Card className="bg-gradient-to-br from-card to-muted/10 backdrop-blur-sm">
            <CardHeader>
                <CardTitle>Spending by Category</CardTitle>
            </CardHeader>
            <CardContent className="flex h-[350px] items-center justify-center">
                <p className="text-muted-foreground">No expenses to display.</p>
            </CardContent>
        </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-card to-muted/10 backdrop-blur-sm">
      <CardHeader>
        <CardTitle>Spending by Category</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <PieChart>
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--background))',
                borderColor: 'hsl(var(--border))',
              }}
              formatter={(value: number, name: string) => [formatCurrency(value), name]}
            />
            <Pie
              data={categoryData}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={100}
              innerRadius={60}
              fill="#8884d8"
              dataKey="value"
              paddingAngle={2}
            >
              {categoryData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Legend
                iconSize={10}
                wrapperStyle={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
