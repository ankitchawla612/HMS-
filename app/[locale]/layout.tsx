import { Sidebar } from "@/components/Sidebar"
import { Header } from "@/components/Header"
import { Toaster } from "sonner"
import { QuickPatientSidebar } from "@/components/patients/QuickPatientSidebar"
import { Inter, Playfair_Display } from "next/font/google"
import "./globals.css"
import "./interactions.css"
import { cn } from "@/lib/utils"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-serif" })

import { AuthProvider } from "@/context/AuthContext"
import { BrandingProvider } from "@/context/BrandingProvider"
import { SidebarProvider } from "@/context/SidebarContext"
import { RoleSwitcher } from "@/components/auth/RoleSwitcher"
import { ErrorBoundary } from "@/components/ErrorBoundary"
import { WebVitals } from "@/components/monitoring/WebVitals"
import { ChatWidget } from "@/components/clinical/ChatWidget"

import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Ensure that { locale } is valid
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages();
  const direction = locale === 'ar' ? 'rtl' : 'ltr';
  return (
    <html lang={locale} dir={direction} suppressHydrationWarning>
      <body suppressHydrationWarning className={cn("flex h-[100dvh] overflow-hidden bg-background text-foreground antialiased font-sans uppercase-none", inter.variable, playfair.variable)}>
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[999] focus:px-4 focus:py-2 focus:bg-[#2D2D2D] focus:text-white focus:rounded-lg focus:text-sm focus:font-bold">
          Skip to main content
        </a>
        <NextIntlClientProvider messages={messages}>
          <AuthProvider>
            <BrandingProvider>
              <WebVitals />
              <SidebarProvider>
                <ErrorBoundary>
                  <nav aria-label="Main navigation">
                    <Sidebar />
                  </nav>
                  <div className="flex flex-1 flex-col overflow-hidden">
                    <Header />
                    <main id="main-content" className="flex-1 overflow-y-auto bg-[#FDFCFB]/50 p-4 md:p-8 pb-[calc(2rem+env(safe-area-inset-bottom))]">
                      {children}
                    </main>
                  </div>
                  <ChatWidget />
                  <RoleSwitcher />
                  <Toaster position="top-right" toastOptions={{
                    style: { background: '#FDFCFB', border: '1px solid #E2D9D0', color: '#2D2D2D' },
                    className: 'font-sans',
                  }} />
                </ErrorBoundary>
              </SidebarProvider>
            </BrandingProvider>
          </AuthProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
