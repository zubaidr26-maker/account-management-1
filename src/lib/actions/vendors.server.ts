import 'server-only';
import { createClient } from '@/lib/supabase/server';
import { Vendor } from '@/types/database.types';

export async function getVendors() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('vendors')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    console.error('Error fetching vendors:', error.message, error.details);
    throw error;
  }

  return data as Vendor[];
}

export async function getVendorById(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('vendors')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching vendor:', error.message);
    throw error;
  }

  return data as Vendor;
}
