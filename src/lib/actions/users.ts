import { createClient } from '@/lib/supabase/client';

export async function getUsers() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching users:', error.message);
    throw error;
  }
  return data || [];
}

export async function updateUserRole(userId: string, role: string) {
  const supabase = createClient();
  const { error } = await supabase
    .from('profiles')
    .update({ role })
    .eq('id', userId);

  if (error) {
    console.error('Error updating user role:', error.message);
    throw error;
  }
}

export async function toggleUserStatus(userId: string, isActive: boolean) {
  const supabase = createClient();
  const { error } = await supabase
    .from('profiles')
    .update({ is_active: isActive })
    .eq('id', userId);

  if (error) {
    console.error('Error updating user status:', error.message);
    throw error;
  }
}
