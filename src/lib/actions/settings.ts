import { createClient } from '@/lib/supabase/client';

// Organization Settings
export async function getOrganizationSettings() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('organization_settings')
    .select('*')
    .limit(1)
    .single();

  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching org settings:', error.message);
    throw error;
  }
  return data;
}

export async function updateOrganizationSettings(settings: {
  name: string;
  address?: string;
  phone?: string;
  email?: string;
}) {
  const supabase = createClient();
  
  // Try update first
  const { data: existing } = await supabase
    .from('organization_settings')
    .select('id')
    .limit(1)
    .single();

  if (existing) {
    const { error } = await supabase
      .from('organization_settings')
      .update(settings)
      .eq('id', existing.id);
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from('organization_settings')
      .insert(settings);
    if (error) throw error;
  }
}

// Tax Categories
export async function getTaxCategories() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('tax_categories')
    .select('*')
    .order('tax_type', { ascending: true });

  if (error) {
    console.error('Error fetching tax categories:', error.message);
    throw error;
  }
  return data || [];
}

export async function createTaxCategory(category: {
  name: string;
  rate_percentage: number;
  tax_type: string;
  description?: string;
}) {
  const supabase = createClient();
  const { error } = await supabase
    .from('tax_categories')
    .insert(category);
  if (error) throw error;
}

export async function deleteTaxCategory(id: string) {
  const supabase = createClient();
  const { error } = await supabase
    .from('tax_categories')
    .delete()
    .eq('id', id);
  if (error) throw error;
}

// Audit Logs
export async function getAuditLogs() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('audit_logs')
    .select('*')
    .order('performed_at', { ascending: false })
    .limit(50);

  if (error) {
    console.error('Error fetching audit logs:', error.message);
    throw error;
  }
  return data || [];
}
