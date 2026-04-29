'use server';

import { prisma } from '@/lib/db';
import { serialize } from '@/lib/utils/serialize';

export async function getVendors() {
  try {
    const vendors = await prisma.vendor.findMany({
      orderBy: { name: 'asc' },
    });
    return serialize(vendors);
  } catch (error: any) {
    console.error('Error fetching vendors:', error.message);
    throw error;
  }
}

export async function getVendorDetails(id: string) {
  try {
    const vendor = await prisma.vendor.findUnique({
      where: { id },
    });
    
    if (!vendor) throw new Error('Vendor not found');
    return serialize(vendor);
  } catch (error: any) {
    console.error('Error fetching vendor:', error.message);
    throw error;
  }
}

export async function createVendor(formData: any) {
  try {
    const vendor = await prisma.vendor.create({
      data: formData,
    });
    return serialize(vendor);
  } catch (error: any) {
    console.error('Error creating vendor:', error);
    throw error;
  }
}

export async function updateVendor(id: string, formData: any) {
  try {
    const vendor = await prisma.vendor.update({
      where: { id },
      data: formData,
    });
    return serialize(vendor);
  } catch (error: any) {
    console.error('Error updating vendor:', error);
    throw error;
  }
}

export async function deleteVendor(id: string) {
  try {
    await prisma.vendor.delete({
      where: { id },
    });
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting vendor:', error);
    throw error;
  }
}

export async function toggleVendorStatus(id: string, isActive: boolean) {
  try {
    const vendor = await prisma.vendor.update({
      where: { id },
      data: { is_active: isActive },
    });
    return serialize(vendor);
  } catch (error: any) {
    console.error('Error toggling vendor status:', error);
    throw error;
  }
}
