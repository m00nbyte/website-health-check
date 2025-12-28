// src/app/layout.tsx

import '@/styles/global.sass';

import type { Metadata } from 'next';
import { Fira_Mono, Fira_Sans } from 'next/font/google';
import Link from 'next/link';

import CTABanner from '@/components/CTABanner';

const firaSans = Fira_Sans({
    weight: '500',
    variable: '--font-fira-sans',
    subsets: ['latin']
});

const firaMono = Fira_Mono({
    weight: '500',
    variable: '--font-fira-mono',
    subsets: ['latin']
});

export const metadata: Metadata = {
    title: 'Website Health Check',
    description: 'Analyze DNS configuration, SSL certificates, security headers, and network performance',
    icons: {
        icon: [{ url: '/favicon.ico' }],
        apple: [{ url: '/apple-icon.png' }],
        other: [
            {
                rel: 'icon',
                url: '/web-app-manifest-192x192.png',
                sizes: '192x192',
                type: 'image/png'
            },
            {
                rel: 'icon',
                url: '/web-app-manifest-512x512.png',
                sizes: '512x512',
                type: 'image/png'
            }
        ]
    }
};

export default function RootLayout({
    children
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className="h-full">
            <body className={`bg-stone-900 ${firaSans.className} ${firaMono.variable} h-full flex flex-col`}>
                <main className="flex-grow">{children}</main>
                <CTABanner variant="float" message="Need Help?" className="mt-2" />
                <footer className="flex-shrink-0 bg-stone-900 text-stone-400 py-4 text-center text-xs">
                    &copy; {new Date().getFullYear()} by{' '}
                    <Link href="https://moonbyte.at/" target="_blank" className="underline">
                        m00nbyte
                    </Link>
                </footer>
            </body>
        </html>
    );
}
