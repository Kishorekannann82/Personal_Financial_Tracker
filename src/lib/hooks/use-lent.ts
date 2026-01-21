'use client';

import { useState, useEffect, useCallback } from 'react';
import { collection, addDoc, query, where, onSnapshot, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/components/auth/auth-provider';
import type { LentItem, NewLentItem, NewExpense } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function useLent() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [lentItems, setLentItems] = useState<LentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLentItems([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const itemsCollection = collection(db, 'lent');
    const q = query(itemsCollection, where('userId', '==', user.uid));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as LentItem[];
      items.sort((a, b) => {
        if (!b.createdAt) return -1;
        if (!a.createdAt) return 1;
        return b.createdAt.seconds - a.createdAt.seconds;
      });
      setLentItems(items);
      setLoading(false);
    }, (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: itemsCollection.path,
        operation: 'list',
      }));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const addLentItem = useCallback(async (item: NewLentItem, addExpense: (expense: NewExpense) => Promise<void>) => {
    if (!user) throw new Error('User not authenticated');
    setLoading(true);
    
    // Add to lent collection
    const itemsCollection = collection(db, 'lent');
    const docRef = await addDoc(itemsCollection, {
      ...item,
      userId: user.uid,
      createdAt: serverTimestamp(),
      status: 'outstanding',
    }).catch(err => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: itemsCollection.path,
        operation: 'create',
        requestResourceData: item,
      }));
      throw err;
    });

    // Also add as an expense
    await addExpense({
      amount: item.amount,
      category: 'Lent',
      description: `Lent to ${item.personName}`,
    });

    setLoading(false);
    toast({ title: 'Success', description: 'Lent item recorded as an expense.' });
  }, [user, toast]);
  
  const markLentAsRepaid = useCallback(async (id: string) => {
    if (!user) throw new Error('User not authenticated');
    setLoading(true);
    const itemRef = doc(db, 'lent', id);
    await updateDoc(itemRef, { status: 'repaid' }).catch(err => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: itemRef.path,
        operation: 'update',
        requestResourceData: { status: 'repaid' },
      }));
      throw err;
    });
    setLoading(false);
    toast({ title: 'Success', description: 'Item marked as repaid. Your wallet has been updated.' });
  }, [user, toast]);

  return { lentItems, loading, addLentItem, markLentAsRepaid };
}
