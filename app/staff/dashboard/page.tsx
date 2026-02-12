'use client';

import { useState, useEffect } from 'react';
import { ShoppingBag, Clock, FileText, CheckCircle, ChevronRight, PlusCircle } from 'lucide-react';
import Link from 'next/link';

export default function StaffDashboard() {
    const [data, setData] = useState<any>(null);

    useEffect(() => {
        fetch('/api/staff/metrics').then(res => res.json()).then(setData);
    }, []);

    if (!data) return <div className="p-8 text-center text-gray-500">Loading Dashboard...</div>;

    const { summary, recentInvoices } = data;

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Operational Overview</h1>
                    <p className="text-gray-500">Welcome back! Here's your activity for today.</p>
                </div>
                <Link href="/staff/areas" className="btn btn-primary gap-2">
                    <PlusCircle size={18} /> New Order
                </Link>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card p-6 border-l-4 border-blue-500 flex items-center justify-between">
                    <div>
                        <div className="text-sm text-gray-500 font-medium">Orders Today</div>
                        <div className="text-3xl font-bold text-gray-800 mt-1">{summary.todayOrders}</div>
                    </div>
                    <div className="bg-blue-50 p-3 rounded-full text-blue-600">
                        <ShoppingBag size={24} />
                    </div>
                </div>

                <div className="card p-6 border-l-4 border-yellow-500 flex items-center justify-between">
                    <div>
                        <div className="text-sm text-gray-500 font-medium">Pending Payments</div>
                        <div className="text-3xl font-bold text-gray-800 mt-1">{summary.pendingOrders}</div>
                    </div>
                    <div className="bg-yellow-50 p-3 rounded-full text-yellow-600">
                        <Clock size={24} />
                    </div>
                </div>

                <div className="card p-6 border-l-4 border-green-500 flex items-center justify-between">
                    <div>
                        <div className="text-sm text-gray-500 font-medium">Accessible Shops</div>
                        <div className="text-3xl font-bold text-gray-800 mt-1">{summary.totalShops}</div>
                    </div>
                    <div className="bg-green-50 p-3 rounded-full text-green-600">
                        <CheckCircle size={24} />
                    </div>
                </div>
            </div>

            {/* Recent Activity Table */}
            <div className="card p-0 overflow-hidden">
                <div className="p-6 border-b bg-gray-50/50">
                    <h3 className="font-bold text-gray-800">Your Recent Invoices</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-white border-b text-gray-500 text-xs uppercase tracking-wider font-bold">
                                <th className="p-4">Invoice #</th>
                                <th className="p-4">Shop</th>
                                <th className="p-4">Amount</th>
                                <th className="p-4">Status</th>
                                <th className="p-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentInvoices.map((inv: any) => (
                                <tr key={inv.order_id} className="border-b last:border-b-0 hover:bg-gray-50 transition-colors">
                                    <td className="p-4 font-mono text-sm text-gray-600">#{inv.order_id}</td>
                                    <td className="p-4 font-semibold text-gray-800">{inv.shop_name}</td>
                                    <td className="p-4 font-bold text-primary">₹{inv.total_amount}</td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-tight uppercase ${inv.payment_status === 'PAID' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {inv.payment_status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right">
                                        <Link href={`/staff/invoices/${inv.order_id}`} className="text-blue-600 hover:text-blue-800 inline-flex items-center gap-1 text-sm font-medium">
                                            View <ChevronRight size={14} />
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                            {recentInvoices.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-gray-400 italic">No recent invoices found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="p-4 bg-gray-50 text-center border-t">
                    <Link href="/staff/orders" className="text-sm font-medium text-gray-500 hover:text-primary">
                        View All History
                    </Link>
                </div>
            </div>
        </div>
    );
}
