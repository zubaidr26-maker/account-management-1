import 'server-only';
import { createClient } from '@/lib/supabase/server';
import { Transaction } from '@/types/database.types';

export async function getTransactions() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('transactions')
    .select('*, vendor:vendors(*), creator:profiles!created_by(*)')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching transactions:', error.message, error.details);
    throw error;
  }

  return data as Transaction[];
}

export async function getTransactionById(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('transactions')
    .select('*, vendor:vendors(*), creator:profiles!created_by(*), approver:profiles!approved_by(*)')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching transaction:', error.message);
    throw error;
  }

  return data as Transaction;
}
