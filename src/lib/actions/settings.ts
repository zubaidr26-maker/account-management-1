'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { serialize } from '@/lib/utils/serialize';

// Organization Settings
export async function getOrganizationSettings() {
  try {
    const settings = await prisma.organizationSettings.findFirst();
    return serialize(settings);
  } catch (error: any) {
    console.error('Error fetching org settings:', error.message);
    throw error;
  }
}

export async function updateOrganizationSettings(settings: {
  name: string;
  address?: string;
  phone?: string;
  email?: string;
}) {
  try {
    const existing = await prisma.organizationSettings.findFirst();

    if (existing) {
      await prisma.organizationSettings.update({
        where: { id: existing.id },
        data: settings,
      });
    } else {
      await prisma.organizationSettings.create({
        data: settings,
      });
    }
    revalidatePath('/settings');
  } catch (error: any) {
    console.error('Error updating org settings:', error.message);
    throw error;
  }
}

// Tax Categories
export async function getTaxCategories() {
  try {
    const categories = await prisma.taxCategory.findMany({
      orderBy: { tax_type: 'asc' },
    });
    return serialize(categories);
  } catch (error: any) {
    console.error('Error fetching tax categories:', error.message);
    throw error;
  }
}

export async function createTaxCategory(category: {
  name: string;
  rate_percentage: number;
  tax_type: string;
  description?: string;
}) {
  try {
    const data = await prisma.taxCategory.create({
      data: category,
    });
    revalidatePath('/settings');
    return serialize(data);
  } catch (error: any) {
    console.error('Error creating tax category:', error.message);
    throw error;
  }
}

export async function updateTaxCategory(id: string, category: {
  name: string;
  rate_percentage: number;
  tax_type: string;
  description?: string;
  is_active?: boolean;
}) {
  try {
    const data = await prisma.taxCategory.update({
      where: { id },
      data: category,
    });
    revalidatePath('/settings');
    return serialize(data);
  } catch (error: any) {
    console.error('Error updating tax category:', error.message);
    throw error;
  }
}

export async function deleteTaxCategory(id: string) {
  try {
    await prisma.taxCategory.delete({
      where: { id },
    });
    revalidatePath('/settings');
  } catch (error: any) {
    console.error('Error deleting tax category:', error.message);
    throw error;
  }
}

// Audit Logs
export async function getAuditLogs() {
  try {
    const logs = await prisma.auditLog.findMany({
      include: { user: { select: { full_name: true } } },
      orderBy: { performed_at: 'desc' },
      take: 50,
    });
    return serialize(logs);
  } catch (error: any) {
    console.error('Error fetching audit logs:', error.message);
    throw error;
  }
}
