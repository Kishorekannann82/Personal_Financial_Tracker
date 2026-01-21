'use client';

import { useState } from 'react';
import { signOut } from 'firebase/auth';
import { getFirebaseAuth, db } from '@/lib/firebase';
import { useAuth } from './auth-provider';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button, buttonVariants } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { LogOut, User as UserIcon, Trash2, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { collection, query, where, getDocs, writeBatch, doc } from 'firebase/firestore';

export function UserNav() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isResetDialogOpen, setResetDialogOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const handleLogout = async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    await signOut(auth);
    router.push('/login');
  };

  const handleResetAccount = async () => {
    if (!user) return;
    setIsResetting(true);
    const auth = getFirebaseAuth();
    if (!auth) return;

    try {
      const batch = writeBatch(db);

      const expensesQuery = query(collection(db, 'expenses'), where('userId', '==', user.uid));
      const lentQuery = query(collection(db, 'lent'), where('userId', '==', user.uid));
      const borrowedQuery = query(collection(db, 'borrowed'), where('userId', '==', user.uid));
      
      const [expensesSnapshot, lentSnapshot, borrowedSnapshot] = await Promise.all([
        getDocs(expensesQuery),
        getDocs(lentQuery),
        getDocs(borrowedQuery),
      ]);

      expensesSnapshot.forEach(doc => batch.delete(doc.ref));
      lentSnapshot.forEach(doc => batch.delete(doc.ref));
      borrowedSnapshot.forEach(doc => batch.delete(doc.ref));
      
      const walletRef = doc(db, 'wallets', user.uid);
      batch.set(walletRef, { balance: 0, userId: user.uid });

      await batch.commit();

      toast({
        title: 'Account Reset',
        description: 'Your account data has been successfully cleared.',
      });
    } catch (error) {
      console.error("Error resetting account: ", error);
      toast({
        title: 'Error',
        description: 'Failed to reset your account. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsResetting(false);
      setResetDialogOpen(false);
    }
  };


  if (!user) {
    return null;
  }

  const userInitial = user.email ? user.email.charAt(0).toUpperCase() : <UserIcon className="h-4 w-4" />;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-9 w-9 rounded-full">
            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-primary text-primary-foreground">{userInitial}</AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end" forceMount>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">My Account</p>
              <p className="text-xs leading-none text-muted-foreground truncate">
                {user.email}
              </p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setResetDialogOpen(true)} className="cursor-pointer text-destructive focus:text-destructive">
            <Trash2 className="mr-2 h-4 w-4" />
            <span>Reset Account</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
            <LogOut className="mr-2 h-4 w-4" />
            <span>Log out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={isResetDialogOpen} onOpenChange={setResetDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete all your expenses, wallet balance, and borrow/lend history.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isResetting}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleResetAccount} disabled={isResetting} className={buttonVariants({ variant: 'destructive' })}>
              {isResetting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
