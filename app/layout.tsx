import './globals.css';
import './utilities.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Internal Oil Manager',
    description: 'Oil Order Management System',
    icons: {
        icon: '/icon.svg',
    },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
