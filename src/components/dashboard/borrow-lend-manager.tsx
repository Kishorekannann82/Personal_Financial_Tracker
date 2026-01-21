'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Loader2, Check } from 'lucide-react';
import { useLent } from '@/lib/hooks/use-lent';
import { useBorrowed } from '@/lib/hooks/use-borrowed';
import { useExpenses } from '@/lib/hooks/use-expenses';
import { useWallet } from '@/lib/hooks/use-wallet';
import { formatCurrency } from '@/lib/utils';
import { format } from 'date-fns';

const formSchema = z.object({
  personName: z.string().min(1, { message: 'Person name is required.' }),
  amount: z.coerce.number().positive({ message: 'Amount must be positive.' }),
});

export function BorrowLendManager() {
  const { addExpense } = useExpenses();
  const { addToBalance } = useWallet();
  const { lentItems, addLentItem, markLentAsRepaid, loading: lentLoading } = useLent();
  const { borrowedItems, addBorrowedItem, markBorrowedAsReceived, markBorrowedAsRepaid, loading: borrowedLoading } = useBorrowed();
  
  const [formType, setFormType] = useState<'lent' | 'borrowed'>('lent');

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { personName: '', amount: 0 },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (formType === 'lent') {
      await addLentItem(values, addExpense);
    } else {
      await addBorrowedItem(values);
    }
    form.reset();
  }

  const handleMarkLentRepaid = async (id: string, amount: number) => {
    await markLentAsRepaid(id);
    await addToBalance(amount);
  };
  
  const handleMarkBorrowedReceived = async (id: string, amount: number) => {
    await markBorrowedAsReceived(id);
    await addToBalance(amount);
  };

  const handleMarkBorrowedRepaid = async (id: string, amount: number, personName: string) => {
    await markBorrowedAsRepaid(id);
    await addExpense({
      amount,
      category: 'Loan Repayment',
      description: `Repaid loan to ${personName}`,
    });
  };

  const outstandingLent = lentItems.filter(i => i.status === 'outstanding');
  const pendingReceiptBorrowed = borrowedItems.filter(i => i.status === 'pending_receipt');
  const outstandingBorrowed = borrowedItems.filter(i => i.status === 'outstanding');

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Add a New Transaction</CardTitle>
          <CardDescription>
            {formType === 'lent'
              ? "Record money you've given to someone. This is treated as an expense until it's repaid."
              : "Record money you've received from someone. Confirming receipt will add it to your wallet."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex gap-2">
            <Button
              onClick={() => setFormType('lent')}
              variant={formType === 'lent' ? 'default' : 'outline'}
              className="w-full"
            >
              I Lent Money
            </Button>
            <Button
              onClick={() => setFormType('borrowed')}
              variant={formType === 'borrowed' ? 'default' : 'outline'}
              className="w-full"
            >
              I Borrowed Money
            </Button>
          </div>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="personName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Person's Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Jane Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount (₹)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="1000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={lentLoading || borrowedLoading}>
                {(lentLoading || borrowedLoading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {formType === 'lent' ? 'Record Lent Money' : 'Record Borrowed Money'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Money I Lent</CardTitle>
            <CardDescription>Money you've given to others that is waiting to be repaid.</CardDescription>
          </CardHeader>
          <CardContent>
            {outstandingLent.length > 0 ? (
              <ul className="space-y-3">
                {outstandingLent.map(item => (
                  <li key={item.id} className="flex flex-col items-start gap-2 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-medium">{item.personName}</p>
                      <p className="text-sm text-muted-foreground">{formatCurrency(item.amount)} on {item.createdAt ? format(item.createdAt.seconds * 1000, 'MMM d') : '...'}</p>
                    </div>
                    <Button size="sm" className="w-full sm:w-auto" onClick={() => handleMarkLentRepaid(item.id, item.amount)}><Check className="mr-1" /> Was Repaid</Button>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-muted-foreground text-center py-4">No outstanding lent money.</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Money I Borrowed</CardTitle>
            <CardDescription>Manage money you have borrowed from others in two steps.</CardDescription>
          </CardHeader>
          <CardContent>
            {pendingReceiptBorrowed.length > 0 && (
              <div className="mb-6">
                <h4 className="font-medium mb-2">Step 1: Confirm You Received the Money</h4>
                <p className="text-sm text-muted-foreground mb-3">Click "I Got It" once you have the money. The amount will be added to your wallet.</p>
                <ul className="space-y-3">
                  {pendingReceiptBorrowed.map(item => (
                    <li key={item.id} className="flex flex-col items-start gap-2 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-medium">{item.personName}</p>
                        <p className="text-sm text-muted-foreground">{formatCurrency(item.amount)}</p>
                      </div>
                      <Button size="sm" className="w-full sm:w-auto" onClick={() => handleMarkBorrowedReceived(item.id, item.amount)}> I Got It</Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            {outstandingBorrowed.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">Step 2: Track and Repay Your Debts</h4>
                 <p className="text-sm text-muted-foreground mb-3">This is money you have received and need to pay back. Repaying will be recorded as an expense.</p>
                 <ul className="space-y-3">
                  {outstandingBorrowed.map(item => (
                    <li key={item.id} className="flex flex-col items-start gap-2 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-medium">{item.personName}</p>
                        <p className="text-sm text-muted-foreground">{formatCurrency(item.amount)}</p>
                      </div>
                      <Button variant="secondary" size="sm" className="w-full sm:w-auto" onClick={() => handleMarkBorrowedRepaid(item.id, item.amount, item.personName)}>I Repaid</Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {pendingReceiptBorrowed.length === 0 && outstandingBorrowed.length === 0 && (
               <p className="text-sm text-muted-foreground text-center py-4">No borrowed money to track.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
