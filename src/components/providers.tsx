'use client';

import { SessionProvider } from 'next-auth/react';
import { QueryClient, QueryClientProvider } from 'react-query';
import { ReactQueryDevtools } from 'react-query/devtools';
import { ThemeProvider } from 'next-themes';
import { useState } from 'react';
import { SocketProvider } from '@/contexts/socket-context';
import { NotificationProvider } from '@/contexts/notification-context';
import { ProjectProvider } from '@/contexts/project-context';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute
            cacheTime: 10 * 60 * 1000, // 10 minutes
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SocketProvider>
            <NotificationProvider>
              <ProjectProvider>
                {children}
                <ReactQueryDevtools initialIsOpen={false} />
              </ProjectProvider>
            </NotificationProvider>
          </SocketProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </SessionProvider>
  );
}

