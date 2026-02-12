'use client';

import Sidebar from '@/components/Sidebar';
import { CartProvider } from '@/components/CartContext';

export default function StaffLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <CartProvider>
            <div style={{ display: 'flex', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
                <Sidebar role="STAFF" />
                <main style={{
                    flex: 1,
                    marginLeft: '250px',
                    padding: '2rem',
                    overflowY: 'auto',
                    width: 'calc(100% - 250px)'
                }}>
                    {children}
                </main>
            </div>
        </CartProvider>
    );
}
