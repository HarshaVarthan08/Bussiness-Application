'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Download, ArrowLeft } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import Link from 'next/link';

export default function InvoicePage() {
    const { id } = useParams();
    const [data, setData] = useState<any>(null);
    const invoiceRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetch(`/api/invoices/${id}`).then(res => res.json()).then(setData);
    }, [id]);

    const downloadPDF = async () => {
        if (!invoiceRef.current) return;

        // Temporarily remove shadow/border for clean print? Or keep it. 
        // html2canvas captures what's visible. I'll capture the card inner.

        const canvas = await html2canvas(invoiceRef.current, { scale: 2 } as any);
        const imgData = canvas.toDataURL('image/png');

        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`invoice-${data?.order?.invoice_number || id}.pdf`);
    };

    if (!data) return <div className="p-8 text-center">Loading invoice...</div>;
    if (data.error) return <div className="p-8 text-center text-red">Error: {data.error}</div>;

    const { order, items } = data;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <Link href="/staff/orders" className="btn btn-secondary gap-2">
                    <ArrowLeft size={16} /> Back to History
                </Link>
                <div className="flex gap-4">
                    <button onClick={downloadPDF} className="btn btn-primary gap-2">
                        <Download size={20} /> Download PDF
                    </button>
                </div>
            </div>

            <div className="card max-w-[210mm] mx-auto p-8 bg-white text-black" ref={invoiceRef}>
                {/* Invoice Header */}
                <div className="flex justify-between border-b pb-4 mb-4">
                    <div>
                        <h2 className="text-3xl font-bold text-gray-800">INVOICE</h2>
                        <div className="text-sm mt-2 text-gray-600">
                            <p>Order #: {order.order_id}</p>
                            <p>Date: {new Date(order.created_at).toLocaleDateString()}</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <h3 className="font-bold text-xl text-primary">Oil Organization</h3>
                        <p className="text-gray-600">Internal Distribution</p>
                        <div className={`mt-4 px-4 py-1 rounded inline-block font-bold text-sm ${order.payment_status === 'PAID' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                            {order.payment_status || 'PENDING'}
                        </div>
                    </div>
                </div>

                {/* Bill To */}
                <div className="mb-8 p-4 bg-gray-50 rounded">
                    <h4 className="text-gray-500 font-bold mb-2 text-xs uppercase tracking-wide">BILL TO</h4>
                    <div className="font-bold text-lg">{order.shop_name}</div>
                    <p className="text-gray-600">{order.owner_name}</p>
                    <p className="text-gray-600">Area: {order.area_name}</p>
                    <p className="text-gray-600">{order.phone_number}</p>
                </div>

                {/* Items Table */}
                <table className="w-full mb-8">
                    <thead>
                        <tr className="border-b-2 border-gray-800">
                            <th className="text-left py-2 text-gray-600">Item</th>
                            <th className="text-center py-2 text-gray-600">Size</th>
                            <th className="text-center py-2 text-gray-600">Qty</th>
                            <th className="text-right py-2 text-gray-600">Price</th>
                            <th className="text-right py-2 text-gray-600">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item: any, i: number) => (
                            <tr key={i} className="border-b border-gray-200">
                                <td className="py-3">
                                    <div className="font-bold">{item.product_name}</div>
                                    <div className="text-xs text-gray-500">{item.brand_name}</div>
                                </td>
                                <td className="text-center py-3">{item.size}</td>
                                <td className="text-center py-3">{item.quantity}</td>
                                <td className="text-right py-3">₹{item.unit_price}</td>
                                <td className="text-right py-3 font-medium">₹{item.total_price}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Totals */}
                <div className="flex justify-end">
                    <div className="w-80">
                        <div className="flex justify-between py-2 text-gray-600">
                            <span>Previous Balance</span>
                            <span>₹{order.previous_balance || 0}</span>
                        </div>
                        <div className="flex justify-between py-2 text-gray-600">
                            <span>Current Order</span>
                            <span>₹{order.total_amount}</span>
                        </div>
                        <div className="flex justify-between py-2 border-t border-b border-gray-300 mt-2">
                            <span className="font-bold text-lg">Total Balance</span>
                            <span className="font-bold text-xl text-primary">₹{Number(order.previous_balance || 0) + Number(order.total_amount)}</span>
                        </div>
                    </div>
                </div>

                <div className="mt-12 text-center text-gray-500 text-sm">
                    <p>Thank you for your business!</p>
                    <p className="mt-2 text-xs">Generated by Internal Oil Manager System</p>
                </div>

                <style jsx>{`
            .text-primary { color: var(--primary-color); }
         `}</style>
            </div>
        </div>
    );
}
