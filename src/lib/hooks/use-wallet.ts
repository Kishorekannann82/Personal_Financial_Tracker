'use client';

import { useState, useEffect, useCallback } from 'react';
import { doc, onSnapshot, setDoc, runTransaction } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/components/auth/auth-provider';
import type { Wallet } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { formatCurrency } from '../utils';

export function useWallet() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setWallet(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const walletRef = doc(db, 'wallets', user.uid);

    const unsubscribe = onSnapshot(walletRef, (docSnap) => {
      if (docSnap.exists()) {
        setWallet({ id: docSnap.id, ...docSnap.data() } as Wallet);
      } else {
        setWallet(null); // No wallet document yet
      }
      setLoading(false);
    }, (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: walletRef.path,
        operation: 'get',
      }));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const setBalance = useCallback(async (balance: number) => {
    if (!user) throw new Error('User not authenticated');
    
    const walletRef = doc(db, 'wallets', user.uid);
    const walletData = { balance, userId: user.uid };
    
    await setDoc(walletRef, walletData, { merge: true }).catch(err => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: walletRef.path,
        operation: 'update',
        requestResourceData: walletData,
      }));
      throw err;
    });
    toast({ title: 'Success', description: 'Wallet balance updated.' });
  }, [user, toast]);

  const addToBalance = useCallback(async (amount: number) => {
    if (!user) throw new Error('User not authenticated');
    if (amount <= 0) return;

    const walletRef = doc(db, 'wallets', user.uid);
    
    try {
      await runTransaction(db, async (transaction) => {
        const walletDoc = await transaction.get(walletRef);
        if (!walletDoc.exists()) {
          transaction.set(walletRef, { balance: amount, userId: user.uid });
        } else {
          const newBalance = walletDoc.data().balance + amount;
          transaction.update(walletRef, { balance: newBalance });
        }
      });
      toast({ title: 'Success', description: `Added ${formatCurrency(amount)} to your wallet.` });
    } catch (e) {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: walletRef.path,
            operation: 'update',
            requestResourceData: { balance: `increment(${amount})` },
        }));
        throw e;
    }
  }, [user, toast]);

  return { wallet, loading, setBalance, addToBalance };
}
