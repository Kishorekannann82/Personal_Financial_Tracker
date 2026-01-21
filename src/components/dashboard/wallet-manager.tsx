'use client';

import { useState } from 'react';
import { Wallet, Loader2 } from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatCurrency } from '@/lib/utils';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import { useWallet } from '@/lib/hooks/use-wallet';

type WalletManagerProps = {
  totalExpenses: number;
};

const formSchema = z.object({
  amount: z.coerce.number().min(0.01, { message: 'Amount must be positive.' }),
});

export function WalletManager({ totalExpenses }: WalletManagerProps) {
  const { wallet, loading, addToBalance } = useWallet();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: undefined,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    await addToBalance(values.amount);
    setIsSubmitting(false);
    form.reset();
  }

  const remainingBalance = wallet ? wallet.balance - totalExpenses : null;

  if (loading) {
    return (
      <Card className="flex h-full flex-col items-center justify-center bg-card/70 backdrop-blur-sm">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-2 text-muted-foreground">Loading Wallet...</p>
      </Card>
    );
  }

  return (
    <Card className="flex h-full flex-col bg-card/70 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wallet className="text-primary" />
          My Wallet
        </CardTitle>
        <CardDescription>Manage your total available funds.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-grow flex-col justify-between space-y-4">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-start"
          >
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem className="flex-grow">
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="Amount to add"
                      {...field}
                      onChange={(e) => field.onChange(e.target.valueAsNumber)}
                      value={field.value ?? ''}
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
              {isSubmitting ? <Loader2 className="animate-spin" /> : 'Add'}
            </Button>
          </form>
        </Form>

        {wallet ? (
          <div className="space-y-3 pt-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Your Balance</span>
              <span className="font-medium">
                {formatCurrency(wallet.balance)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Total Spent</span>
              <span className="font-medium text-destructive">
                - {formatCurrency(totalExpenses)}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between border-t pt-3">
              <span className="text-base font-bold">Remaining</span>
              <span className="text-lg font-bold text-primary">
                {remainingBalance !== null
                  ? formatCurrency(remainingBalance)
                  : '...'}
              </span>
            </div>
          </div>
        ) : (
          <div className="pt-8 text-center text-muted-foreground">
            Your wallet is empty. Add funds to get started.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
