'use client';

import { useState, useEffect, useCallback } from 'react';
import { collection, addDoc, query, where, onSnapshot, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/components/auth/auth-provider';
import type { BorrowedItem, NewBorrowedItem } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function useBorrowed() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [borrowedItems, setBorrowedItems] = useState<BorrowedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setBorrowedItems([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const itemsCollection = collection(db, 'borrowed');
    const q = query(itemsCollection, where('userId', '==', user.uid));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as BorrowedItem[];
      items.sort((a, b) => {
        if (!b.createdAt) return -1;
        if (!a.createdAt) return 1;
        return b.createdAt.seconds - a.createdAt.seconds;
      });
      setBorrowedItems(items);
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

  const addBorrowedItem = useCallback(async (item: NewBorrowedItem) => {
    if (!user) throw new Error('User not authenticated');
    setLoading(true);
    const itemsCollection = collection(db, 'borrowed');
    await addDoc(itemsCollection, {
      ...item,
      userId: user.uid,
      createdAt: serverTimestamp(),
      status: 'pending_receipt',
    }).catch(err => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: itemsCollection.path,
        operation: 'create',
        requestResourceData: item,
      }));
      throw err;
    });
    setLoading(false);
    toast({ title: 'Success', description: 'Borrowed item recorded.' });
  }, [user, toast]);
  
  const updateStatus = useCallback(async (id: string, status: BorrowedItem['status']) => {
    if (!user) throw new Error('User not authenticated');
    setLoading(true);
    const itemRef = doc(db, 'borrowed', id);
    await updateDoc(itemRef, { status }).catch(err => {
       errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: itemRef.path,
        operation: 'update',
        requestResourceData: { status },
      }));
      throw err;
    });
    setLoading(false);
  }, [user]);

  const markBorrowedAsReceived = useCallback(async (id: string) => {
    await updateStatus(id, 'outstanding');
    toast({ title: 'Success', description: 'Item marked as received. Wallet updated.' });
  }, [updateStatus, toast]);
  
  const markBorrowedAsRepaid = useCallback(async (id: string) => {
    await updateStatus(id, 'repaid');
    toast({ title: 'Success', description: 'Item marked as repaid.' });
  }, [updateStatus, toast]);

  return { borrowedItems, loading, addBorrowedItem, markBorrowedAsReceived, markBorrowedAsRepaid };
}
