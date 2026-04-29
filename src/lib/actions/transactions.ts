'use server';

import { prisma } from '@/lib/db';
import { auth } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { serialize } from '@/lib/utils/serialize';
import fs from 'fs/promises';
import path from 'path';

export async function getTransactions() {
  try {
    const transactions = await prisma.transaction.findMany({
      include: {
        vendor: true,
        creator: true,
      },
      orderBy: {
        created_at: 'desc',
      },
    });
    return serialize(transactions);
  } catch (error: any) {
    console.error('Error fetching transactions:', error.message);
    throw error;
  }
}

export async function getTransactionById(id: string) {
  try {
    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: {
        vendor: true,
        creator: true,
        approver: true,
      },
    });
    return serialize(transaction);
  } catch (error: any) {
    console.error('Error fetching transaction:', error.message);
    throw error;
  }
}

export async function createTransaction(formData: FormData) {
  try {
    const session = await auth();
    if (!session?.user?.id) throw new Error('Authentication required');

    // Extract fields from FormData
    const amount = Number(formData.get('amount'));
    const vendor_id = formData.get('vendor_id') as string;
    const purpose = formData.get('purpose') as string;
    const description = formData.get('description') as string;
    const payment_mode = formData.get('payment_mode') as string;
    const transaction_date = formData.get('transaction_date') as string;
    const withholding_tax_rate = Number(formData.get('withholding_tax_rate'));
    const income_tax = Number(formData.get('income_tax'));
    const sales_tax = Number(formData.get('sales_tax'));
    const tax_amount = Number(formData.get('tax_amount'));
    const net_payment = Number(formData.get('net_payment'));
    
    // Optional fields
    const cheque_no = formData.get('cheque_no') as string;
    const cheque_date = formData.get('cheque_date') as string;
    const bank_name = formData.get('bank_name') as string;
    const reference_no = formData.get('reference_no') as string;

    // Handle File Upload
    const file = formData.get('document_file');
    let document_url = formData.get('document_url') as string;

    console.log('File upload check:', {
      hasFile: !!file,
      isFileInstance: file instanceof File,
      fileName: file instanceof File ? file.name : 'N/A'
    });

    if (file && file instanceof File && file.size > 0) {
      try {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Create a unique filename
        const uniqueFilename = `${Date.now()}_${file.name.replace(/\s+/g, '_')}`;
        const publicPath = path.join(process.cwd(), 'public', uniqueFilename);
        
        console.log('Writing file to:', publicPath);
        await fs.writeFile(publicPath, buffer);
        document_url = uniqueFilename;
        console.log('File written successfully:', document_url);
      } catch (fileError) {
        console.error('Failed to save file:', fileError);
        // Continue without file rather than crashing if file save fails? 
        // No, user wants the file.
        throw new Error('Failed to save document attachment');
      }
    }

    // Auto-generate transaction number
    const year = new Date().getFullYear();
    const count = await prisma.transaction.count();
    const transaction_no = `TXN-${year}-${10001 + count}`;

    const transaction = await prisma.transaction.create({
      data: {
        transaction_no,
        amount,
        vendor_id,
        purpose,
        description,
        payment_mode,
        transaction_date: transaction_date ? new Date(transaction_date) : new Date(),
        withholding_tax_rate,
        income_tax,
        sales_tax,
        tax_amount,
        net_payment,
        cheque_no,
        cheque_date: cheque_date ? new Date(cheque_date) : null,
        bank_name,
        reference_no,
        document_url,
        created_by: session.user.id,
        status: 'pending',
      },
    });

    revalidatePath('/dashboard');
    revalidatePath('/finance');
    return serialize(transaction);
  } catch (error: any) {
    console.error('Error creating transaction:', error);
    throw error;
  }
}

export async function updateTransactionStatus(id: string, status: 'approved' | 'rejected', remarks?: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) throw new Error('Authentication required');

    const transaction = await prisma.transaction.update({
      where: { id },
      data: {
        status,
        remarks,
        approved_by: session.user.id,
        approved_at: new Date(),
      },
    });

    revalidatePath('/dashboard');
    revalidatePath('/finance');
    return serialize(transaction);
  } catch (error: any) {
    console.error('Error updating transaction status:', error.message);
    throw error;
  }
}

export async function deleteTransaction(id: string) {
  try {
    await prisma.transaction.delete({
      where: { id },
    });
    revalidatePath('/dashboard');
    revalidatePath('/finance');
  } catch (error: any) {
    console.error('Error deleting transaction:', error.message);
    throw error;
  }
}
