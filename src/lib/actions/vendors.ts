import { createClient } from '@/lib/supabase/client';
import { Vendor, VendorFormData } from '@/types/database.types';

export async function getVendors() {
  const supabase = createClient();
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

export async function getVendorDetails(id: string) {
  const supabase = createClient();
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

export async function createVendor(formData: VendorFormData) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('vendors')
    .insert([formData])
    .select()
    .single();

  if (error) {
    console.error('Error creating vendor:', error);
    throw error;
  }

  return data;
}

export async function updateVendor(id: string, formData: Partial<VendorFormData>) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('vendors')
    .update(formData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating vendor:', error);
    throw error;
  }

  return data;
}

export async function deleteVendor(id: string) {
  const supabase = createClient();
  const { error } = await supabase
    .from('vendors')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting vendor:', error);
    throw error;
  }
}

export async function toggleVendorStatus(id: string, isActive: boolean) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('vendors')
    .update({ is_active: isActive })
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error toggling vendor status:', error);
    throw error;
  }

  return data;
}
