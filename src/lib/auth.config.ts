import type { NextAuthConfig } from 'next-auth';

export const authConfig = {
  trustHost: true,
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const { pathname } = nextUrl;

      // Never intercept API routes — NextAuth needs these to work freely
      if (pathname.startsWith('/api')) return true;

      // Admin-only routes: dashboard panel + all its sub-pages
      const isAdminOnlyRoute =
        pathname.startsWith('/dashboard') ||
        pathname.startsWith('/transactions') ||
        pathname.startsWith('/vendors') ||
        pathname.startsWith('/reports') ||
        pathname.startsWith('/users') ||
        pathname.startsWith('/settings');

      // User-accessible protected routes: only /finance/*
      const isUserRoute = pathname.startsWith('/finance');

      const isProtected = isAdminOnlyRoute || isUserRoute;

      const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/signup');
      const userRole = (auth?.user as any)?.role;

      // Redirect unauthenticated users to login
      if (isProtected && !isLoggedIn) return false;

      // Redirect logged-in users away from auth pages
      if (isAuthPage && isLoggedIn) {
        if (userRole === 'admin') {
          return Response.redirect(new URL('/dashboard', nextUrl));
        }
        return Response.redirect(new URL('/finance', nextUrl));
      }

      // Root redirect based on role
      if (pathname === '/' && isLoggedIn) {
        if (userRole === 'admin') {
          return Response.redirect(new URL('/dashboard', nextUrl));
        }
        return Response.redirect(new URL('/finance', nextUrl));
      }

      // Block non-admins from all admin-only routes
      if (isAdminOnlyRoute && userRole !== 'admin' && isLoggedIn) {
        return Response.redirect(new URL('/finance', nextUrl));
      }

      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.role = (user as any).role;
        token.id = user.id;
      }
      // Handle session updates
      if (trigger === 'update' && session?.role) {
        token.role = session.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role as string;
        (session.user as any).id = token.id as string;
      }
      return session;
    },
  },
  providers: [], // Add providers with an empty array for now
} satisfies NextAuthConfig;
