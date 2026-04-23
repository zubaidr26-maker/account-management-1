'use server';

import { createClient, createAdminClient } from '@/lib/supabase/server';
import { Vendor, VendorFormData } from '@/types/database.types';
import { revalidatePath } from 'next/cache';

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

export async function toggleVendorStatus(id: string, isActive: boolean) {
  console.log(`[Vendors Action] Toggling status for vendor ${id} to ${isActive}`);
  try {
    // Use a direct client for admin operations to ensure service role is truly bypass-RLS
    const { createClient: createSupbaseClient } = await import('@supabase/supabase-js');
    const supabase = createSupbaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { data, error } = await supabase
      .from('vendors')
      .update({ is_active: isActive })
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) {
      console.error('[Vendors Action] Supabase error:', error);
      throw new Error(error.message || 'Failed to update vendor status');
    }

    if (!data) {
      console.warn('[Vendors Action] No vendor found or updated for ID:', id);
      throw new Error('Vendor not found');
    }

    console.log('[Vendors Action] Status updated successfully:', data.is_active);
    revalidatePath('/vendors');
    return data as Vendor;
  } catch (err: any) {
    console.error('[Vendors Action] Unexpected error:', err);
    throw err;
  }
}

export async function deleteVendor(id: string) {
  try {
    const { createClient: createSupbaseClient } = await import('@supabase/supabase-js');
    const supabase = createSupbaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { error } = await supabase
      .from('vendors')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('[Vendors Action] Delete error:', error);
      throw new Error(error.message || 'Failed to delete vendor');
    }

    revalidatePath('/vendors');
    return true;
  } catch (err: any) {
    console.error('[Vendors Action] Unexpected error:', err);
    throw err;
  }
}

export async function createVendor(formData: VendorFormData) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('vendors')
    .insert([formData])
    .select()
    .single();

  if (error) {
    console.error('Error creating vendor:', error);
    throw new Error(error.message || 'Failed to create vendor');
  }

  revalidatePath('/vendors');
  return data as Vendor;
}

export async function updateVendor(id: string, formData: Partial<VendorFormData>) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('vendors')
    .update(formData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating vendor:', error);
    throw new Error(error.message || 'Failed to update vendor');
  }

  revalidatePath('/vendors');
  revalidatePath(`/vendors/${id}`);
  return data as Vendor;
}
