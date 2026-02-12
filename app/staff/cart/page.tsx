'use client';

import { useCart } from '@/components/CartContext';
import { useRouter } from 'next/navigation';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function CartPage() {
    const { cart, updateQuantity, clearCart, totalAmount, shopId, areaId } = useCart();
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successId, setSuccessId] = useState<number | null>(null);

    const handleOrder = async () => {
        if (!shopId) return alert('Select a shop in New Order page');
        if (Object.keys(cart).length === 0) return alert('Cart is empty');

        setIsSubmitting(true);
        try {
            const items = Object.values(cart).map((item: any) => ({
                category: item.product.category_name,
                product_name: item.product.product_name,
                brand_name: item.product.brand_name,
                size: item.product.size,
                quantity: item.quantity,
                unit_price: item.product.unit_price,
                total_price: Number(item.product.unit_price) * item.quantity
            }));

            const res = await fetch('/api/orders/confirm', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    shopId,
                    areaId,
                    items,
                    totalAmount
                })
            });

            if (res.ok) {
                const data = await res.json();
                setSuccessId(data.orderId);
                clearCart();
                router.push(`/invoices/${data.orderId}`);
            } else {
                alert('Order failed');
            }
        } catch (e) {
            alert('Error placing order');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (Object.keys(cart).length === 0) {
        return (
            <div className="card text-center p-12">
                <h2 className="text-xl font-bold mb-4">Your Cart is Empty</h2>
                <button onClick={() => router.push('/orders/new')} className="btn btn-primary">Start New Order</button>
            </div>
        );
    }

    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Shopping Cart</h1>

            <div className="card mb-6">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b">
                            <th className="pb-3">Product</th>
                            <th className="pb-3">Price</th>
                            <th className="pb-3 text-center">Quantity</th>
                            <th className="pb-3 text-right">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {Object.values(cart).map((item: any) => (
                            <tr key={item.product.product_id} className="border-b">
                                <td className="py-4">
                                    <div className="font-bold">{item.product.product_name}</div>
                                    <div className="text-sm text-gray-500">{item.product.brand_name} • {item.product.size}</div>
                                </td>
                                <td className="py-4">₹{item.product.unit_price}</td>
                                <td className="py-4 text-center">
                                    <div className="flex items-center justify-center gap-3">
                                        <button onClick={() => updateQuantity(item.product, -1)} className="btn btn-secondary p-1 rounded-full"><Minus size={16} /></button>
                                        <span className="font-bold w-8">{item.quantity}</span>
                                        <button onClick={() => updateQuantity(item.product, 1)} className="btn btn-primary p-1 rounded-full"><Plus size={16} /></button>
                                    </div>
                                </td>
                                <td className="py-4 text-right font-bold">₹{Number(item.product.unit_price) * item.quantity}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="flex justify-end">
                <div className="card w-full max-w-md">
                    <div className="flex justify-between mb-4 text-lg">
                        <span>Total Amount</span>
                        <span className="font-bold">₹{totalAmount}</span>
                    </div>

                    <div className="flex gap-4">
                        <button onClick={clearCart} className="btn btn-danger w-full gap-2"><Trash2 size={18} /> Clear</button>
                        <button
                            onClick={handleOrder}
                            disabled={isSubmitting}
                            className={`btn btn-primary w-full ${isSubmitting ? 'opacity-50' : ''}`}
                        >
                            {isSubmitting ? 'Processing...' : 'Confirm Order'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
