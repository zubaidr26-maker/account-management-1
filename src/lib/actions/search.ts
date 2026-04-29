'use server';

import { prisma } from '@/lib/db';
import { serialize } from '@/lib/utils/serialize';

import { auth } from '@/lib/auth';

export async function globalSearch(query: string) {
  if (!query || query.length < 2) return { transactions: [], vendors: [] };

  const session = await auth();
  if (!session?.user) return { transactions: [], vendors: [] };

  const user = session.user as any;
  const isAdmin = user.role === 'admin';

  try {
    const [transactions, vendors] = await Promise.all([
      prisma.transaction.findMany({
        where: {
          AND: [
            {
              OR: [
                { transaction_no: { contains: query } },
                { purpose: { contains: query } },
                { vendor: { name: { contains: query } } },
              ],
            },
            // If not admin, only search their own transactions
            !isAdmin ? { created_by: user.id } : {},
          ],
        },
        include: { vendor: { select: { name: true } } },
        take: 10,
        orderBy: { transaction_date: 'desc' },
      }),
      prisma.vendor.findMany({
        where: {
          OR: [
            { name: { contains: query } },
            { ntn_number: { contains: query } },
            { contact_person: { contains: query } },
          ],
        },
        take: 10,
        orderBy: { name: 'asc' },
      }),
    ]);

    return serialize({
      transactions,
      vendors,
    });
  } catch (error: any) {
    console.error('Global search error:', error.message);
    return { transactions: [], vendors: [] };
  }
}
