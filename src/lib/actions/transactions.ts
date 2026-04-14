import { createClient } from '@/lib/supabase/client';
import { Transaction, TransactionFormData } from '@/types/database.types';

export async function getTransactions() {
  const supabase = createClient();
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
  const supabase = createClient();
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

export async function createTransaction(formData: TransactionFormData) {
  const supabase = createClient();
  
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;

  const { data, error } = await supabase
    .from('transactions')
    .insert([{
      ...formData,
      created_by: userData.user.id,
      status: 'pending'
    }])
    .select()
    .single();

  if (error) {
    console.error('Error creating transaction:', error);
    throw error;
  }

  return data;
}

export async function updateTransactionStatus(id: string, status: 'approved' | 'rejected', remarks?: string) {
  const supabase = createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;

  const { data, error } = await supabase
    .from('transactions')
    .update({ 
      status, 
      remarks, 
      approved_by: userData.user.id,
      approved_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating transaction status:', error.message);
    throw error;
  }

  return data;
}

export async function deleteTransaction(id: string) {
  const supabase = createClient();
  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting transaction:', error.message);
    throw error;
  }
}
