'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Eye } from 'lucide-react';

export default function OrdersPage() {
    const [orders, setOrders] = useState<any[]>([]);

    useEffect(() => {
        fetch('/api/orders').then(res => res.json()).then(setOrders);
    }, []);

    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Orders History</h1>
            <div className="card overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b">
                            <th className="p-3">Order #</th>
                            <th className="p-3">Date</th>
                            <th className="p-3">Shop</th>
                            <th className="p-3">Area</th>
                            <th className="p-3">Amount</th>
                            <th className="p-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.length === 0 ? (
                            <tr><td colSpan={6} className="p-4 text-center">No orders found.</td></tr>
                        ) : (
                            orders.map(order => (
                                <tr key={order.order_id} className="border-b hover:bg-gray-50">
                                    <td className="p-3 text-sm">{order.order_id}</td>
                                    <td className="p-3 text-sm">{new Date(order.created_at).toLocaleDateString()}</td>
                                    <td className="p-3 font-medium">{order.shop_name}</td>
                                    <td className="p-3 text-sm">{order.area_name}</td>
                                    <td className="p-3 font-bold">₹{order.total_amount}</td>
                                    <td className="p-3">
                                        <Link href={`/invoices/${order.order_id}`} className="btn btn-secondary text-sm gap-2 inline-flex">
                                            <Eye size={16} /> View
                                        </Link>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
