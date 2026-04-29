'use server';

import { prisma } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';
import { serialize } from '@/lib/utils/serialize';

export async function getUsers() {
  try {
    const users = await prisma.user.findMany({
      orderBy: { created_at: 'desc' },
    });
    return serialize(users);
  } catch (error: any) {
    console.error('Error fetching users:', error.message);
    throw error;
  }
}

export async function updateUserRole(userId: string, role: string) {
  try {
    await prisma.user.update({
      where: { id: userId },
      data: { role },
    });
    revalidatePath('/users');
  } catch (error: any) {
    console.error('Error updating user role:', error.message);
    throw error;
  }
}

export async function toggleUserStatus(userId: string, isActive: boolean) {
  try {
    await prisma.user.update({
      where: { id: userId },
      data: { is_active: isActive },
    });
    revalidatePath('/users');
  } catch (error: any) {
    console.error('Error updating user status:', error.message);
    throw error;
  }
}

export async function registerUser(data: any) {
  try {
    const { email, password, fullName } = data;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new Error('Email already registered');
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create the user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        full_name: fullName,
        department: 'General', // Default department
        role: 'user', // Default role
      },
    });

    return { success: true, user: { id: user.id, email: user.email } };
  } catch (error: any) {
    console.error('Registration error:', error.message);
    return { success: false, error: error.message };
  }
}

export async function createUser(data: any) {
  try {
    const { email, password, fullName, department, role } = data;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new Error('Email already registered');
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create the user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        full_name: fullName,
        department: department || 'General',
        role: role || 'user',
        is_active: true,
      },
    });

    revalidatePath('/users');
    return { success: true, user: serialize(user) };
  } catch (error: any) {
    console.error('Create user error:', error.message);
    return { success: false, error: error.message };
  }
}
