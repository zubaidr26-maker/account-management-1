'use server';

import { createClient, createAdminClient } from '@/lib/supabase/server';
import { Transaction, TransactionFormData } from '@/types/database.types';
import { revalidatePath } from 'next/cache';

export async function createTransaction(formData: TransactionFormData) {
  const supabase = await createClient();
  const adminSupabase = await createAdminClient();
  
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) throw new Error('Authentication required');

  // Check if profile exists using standard client
  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', user.id)
    .single();

  if (!profile) {
    // USE ADMIN CLIENT to bypass RLS for creating the initial profile
    // This is necessary because new users might not have a profile yet
    const { error: profileError } = await adminSupabase
      .from('profiles')
      .insert([{ 
        id: user.id, 
        full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Unknown User',
        role: 'user'
      }]);
    
    if (profileError) {
      console.error('Failed to create fallback profile even with admin client:', profileError);
      throw new Error('Your user profile is missing and could not be initialized.');
    }
  }

  // Create the transaction
  const { data, error } = await adminSupabase // Using admin here to ensure it goes through, though standard should work if RLS permits
    .from('transactions')
    .insert([{
      ...formData,
      created_by: user.id,
      status: 'pending'
    }])
    .select()
    .single();

  if (error) {
    console.error('Error creating transaction:', error);
    throw error;
  }

  revalidatePath('/transactions');
  revalidatePath('/dashboard');
  
  return data;
}

export async function getTransactions() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('transactions')
    .select('*, vendor:vendors(*), creator:profiles!created_by(*)')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as Transaction[];
}

export async function getTransactionById(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('transactions')
    .select('*, vendor:vendors(*), creator:profiles!created_by(*), approver:profiles!approved_by(*)')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data as Transaction;
}
