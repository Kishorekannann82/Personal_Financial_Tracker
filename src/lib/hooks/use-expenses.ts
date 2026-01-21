'use client';

import { useState, useEffect, useCallback } from 'react';
import { collection, addDoc, query, where, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/components/auth/auth-provider';
import type { Expense, NewExpense } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function useExpenses() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setExpenses([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const expensesCollection = collection(db, 'expenses');
    const q = query(
      expensesCollection,
      where('userId', '==', user.uid),
    );

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const expensesData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Expense[];
        expensesData.sort((a, b) => {
          if (!b.createdAt) return -1;
          if (!a.createdAt) return 1;
          return b.createdAt.seconds - a.createdAt.seconds;
        });
        setExpenses(expensesData);
        setLoading(false);
      },
      async (error) => {
        const permissionError = new FirestorePermissionError({
          path: expensesCollection.path,
          operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const addExpense = useCallback(async (newExpense: NewExpense) => {
    if (!user) {
      toast({
        title: 'Authentication Error',
        description: 'You must be logged in to add an expense.',
        variant: 'destructive',
      });
      throw new Error('User not authenticated');
    }

    const expensesCollection = collection(db, 'expenses');
    
    return addDoc(expensesCollection, {
        ...newExpense,
        userId: user.uid,
        createdAt: serverTimestamp(),
      })
      .then(() => {
          toast({
              title: 'Success',
              description: 'Expense added successfully.',
          });
      })
      .catch((serverError) => {
        const permissionError = new FirestorePermissionError({
          path: expensesCollection.path,
          operation: 'create',
          requestResourceData: newExpense,
        });
        errorEmitter.emit('permission-error', permissionError);
        
        // Rethrow so the form's promise is rejected
        throw serverError;
      });
  }, [user, toast]);

  return { expenses, addExpense, loading };
}
