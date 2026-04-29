'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Loader2, User, Receipt, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession } from 'next-auth/react';
import { globalSearch } from '@/lib/actions/search';
import { useDebounce } from '@/hooks/use-debounce';

export function GlobalSearch() {
  const router = useRouter();
  const { data: session } = useSession();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ transactions: any[]; vendors: any[] } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 300);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    async function performSearch() {
      if (debouncedQuery.length < 2) {
        setResults(null);
        return;
      }

      setIsLoading(true);
      try {
        const data = await globalSearch(debouncedQuery);
        setResults(data);
        setIsOpen(true);
      } catch (error) {
        console.error('Search failed:', error);
      } finally {
        setIsLoading(false);
      }
    }

    performSearch();
  }, [debouncedQuery]);

  const handleSelect = (href: string) => {
    router.push(href);
    setIsOpen(false);
    setQuery('');
  };

  return (
    <div ref={containerRef} className="relative flex-1 max-w-md">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value.length >= 2) setIsOpen(true);
          }}
          onFocus={() => {
            if (query.length >= 2) setIsOpen(true);
          }}
          placeholder="Search transactions, vendors..."
          className="h-10 w-full rounded-xl border border-border bg-background pl-10 pr-10 text-sm text-foreground placeholder-muted-foreground outline-none transition-all focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
          {isLoading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
          {query && (
            <button 
              onClick={() => { setQuery(''); setResults(null); }}
              className="p-1 hover:bg-accent rounded-md transition-colors"
            >
              <X className="h-3 w-3 text-muted-foreground" />
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (results?.transactions.length || results?.vendors.length) ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute top-full mt-2 w-full max-h-[400px] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl z-50 p-2 scrollbar-thin scrollbar-thumb-border"
          >
            {results.vendors.length > 0 && (
              <div className="mb-4">
                <h4 className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Vendors</h4>
                <div className="space-y-1">
                  {results.vendors.map((vendor) => (
                    <button
                      key={vendor.id}
                      onClick={() => {
                        const prefix = (session?.user as any)?.role === 'admin' ? '' : '/finance';
                        handleSelect(`${prefix}/vendors`);
                      }}
                      className="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-left hover:bg-accent transition-colors group"
                    >
                      <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-all">
                        <User className="h-4 w-4" />
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <p className="font-medium truncate">{vendor.name}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{vendor.ntn_number || 'No NTN'}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {results.transactions.length > 0 && (
              <div>
                <h4 className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Transactions</h4>
                <div className="space-y-1">
                  {results.transactions.map((txn) => (
                    <button
                      key={txn.id}
                      onClick={() => {
                        const prefix = (session?.user as any)?.role === 'admin' ? '' : '/finance';
                        handleSelect(`${prefix}/transactions`);
                      }}
                      className="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-left hover:bg-accent transition-colors group"
                    >
                      <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                        <Receipt className="h-4 w-4" />
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <p className="font-medium truncate">{txn.transaction_no}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{txn.vendor?.name} • {txn.purpose}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        ) : isOpen && query.length >= 2 && !isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-full mt-2 w-full rounded-2xl border border-border bg-card shadow-2xl z-50 p-6 text-center"
          >
            <p className="text-sm text-muted-foreground">No results found for "{query}"</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
