'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle, Clock } from 'lucide-react';

export default function PaymentManagement() {
    const [orders, setOrders] = useState<any[]>([]);
    const [filterShop, setFilterShop] = useState('');
    const router = useRouter();

    const fetchOrders = () => {
        // We can reuse the main orders API if we add filtering, or create a specific one.
        // Let's use /api/orders and filter client side for PENDING, or add ?status=PENDING
        // Ideally we need an API that supports filtering.
        // For now, I'll fetch 'history' and filtter. Or better, create a focused query in `useEffect`.
        fetch('/api/orders').then(res => res.json()).then(data => {
            // Filter only pending
            const pending = data.filter((o: any) => o.payment_status === 'PENDING');
            setOrders(pending);
        });
    };

    useEffect(() => { fetchOrders(); }, []);

    const updateStatus = async (orderId: number, status: string) => {
        if (!confirm(`Mark Order #${orderId} as ${status}?`)) return;

        const res = await fetch(`/api/orders/${orderId}/payment-status`, {
            method: 'PUT',
            body: JSON.stringify({ paymentStatus: status })
        });

        if (res.ok) fetchOrders();
        else alert('Failed to update status');
    };

    const filtered = orders.filter(o => o.shop_name.toLowerCase().includes(filterShop.toLowerCase()));

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">Payment Management</h1>

            <div className="mb-6 flex gap-4 bg-white p-4 rounded shadow-sm border">
                <input
                    className="input max-w-sm"
                    placeholder="Filter by Shop Name..."
                    value={filterShop}
                    onChange={e => setFilterShop(e.target.value)}
                />
                <div className="flex items-center gap-2 ml-auto text-gray-500">
                    <Clock size={16} />
                    <span>{filtered.length} Pending Orders</span>
                </div>
            </div>

            <div className="card overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b bg-gray-50">
                            <th className="p-3">Order #</th>
                            <th className="p-3">Date</th>
                            <th className="p-3">Shop</th>
                            <th className="p-3">Area</th>
                            <th className="p-3 text-right">Amount</th>
                            <th className="p-3 text-center">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.length === 0 && (
                            <tr><td colSpan={6} className="p-8 text-center text-gray-500">No pending payments found.</td></tr>
                        )}
                        {filtered.map(o => (
                            <tr key={o.order_id} className="border-b hover:bg-yellow-50">
                                <td className="p-3 font-mono text-sm">#{o.order_id}</td>
                                <td className="p-3 text-sm">{new Date(o.created_at).toLocaleDateString()}</td>
                                <td className="p-3 font-bold">{o.shop_name}</td>
                                <td className="p-3 text-sm text-gray-500">{o.area_name}</td>
                                <td className="p-3 text-right font-bold">₹{o.total_amount}</td>
                                <td className="p-3 text-center">
                                    <button
                                        onClick={() => updateStatus(o.order_id, 'PAID')}
                                        className="btn bg-green-100 text-green-700 hover:bg-green-200 py-1 px-3 text-sm gap-2 inline-flex items-center"
                                    >
                                        <CheckCircle size={14} /> Mark Paid
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
