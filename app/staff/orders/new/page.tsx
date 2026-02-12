'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Minus, ShoppingCart, CheckCircle, ArrowLeft } from 'lucide-react';
import { useCart } from '@/components/CartContext';
import Link from 'next/link';

interface Product {
    product_id: number;
    product_name: string;
    brand_name: string;
    size: string;
    unit_price: string;
    category_name: string;
}

export default function OrderProductsPage() {
    const router = useRouter();
    const {
        cart, areaId, areaName, shopId, shopName, categoryId, categoryName,
        updateQuantity, clearCart, totalAmount
    } = useCart();

    const [products, setProducts] = useState<Product[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successId, setSuccessId] = useState<number | null>(null);

    useEffect(() => {
        if (!categoryId) {
            router.push('/staff/orders/categories');
            return;
        }
        fetch(`/api/products?categoryId=${categoryId}`).then(res => res.json()).then(setProducts);
    }, [categoryId, router]);

    const handleOrder = async () => {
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
                clearCart();
                // setSuccessId(data.orderId);
                router.push(`/staff/invoices/${data.orderId}`);
            } else {
                alert('Order failed');
            }
        } catch (e) {
            alert('Error placing order');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (successId) {
        return (
            <div className="card text-center p-12 max-w-lg mx-auto mt-10">
                <CheckCircle className="mx-auto text-success mb-6" size={64} color="var(--success-color)" />
                <h2 className="text-2xl font-bold mb-2">Order Confirmed!</h2>
                <p className="mb-8 text-gray-500">Order #{successId} for {shopName} has been placed.</p>
                <div className="flex flex-col gap-4">
                    <button onClick={() => router.push(`/invoices/${successId}`)} className="btn btn-primary w-full justify-center">View Invoice</button>
                    <button onClick={() => router.push('/areas')} className="btn btn-secondary w-full justify-center">Start New Order</button>
                </div>
            </div>
        );
    }

    if (!categoryId) return null;

    return (
        <div className="flex gap-6 relative items-start">
            {/* Main Content */}
            <div className="flex-1 min-w-0">
                {/* Header Context */}
                <div className="card mb-6 bg-slate-50 border-slate-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="text-sm text-gray-500 uppercase tracking-wide font-bold mb-1">Current Context</div>
                            <div className="flex gap-6 text-sm">
                                <div>Area: <span className="font-bold text-black">{areaName}</span></div>
                                <div>Shop: <span className="font-bold text-black">{shopName}</span></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-4">
                        <Link href="/staff/orders/categories" className="btn btn-secondary"><ArrowLeft size={16} /></Link>
                        <div>
                            <h1 className="text-xl font-bold">New Order</h1>
                            <h2 className="text-lg font-semibold text-primary">{categoryName} Products</h2>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-4">
                    {products.map(product => {
                        const qty = cart[product.product_id]?.quantity || 0;
                        return (
                            <div key={product.product_id} className="card p-4 flex flex-col justify-between h-full">
                                <div className="mb-4">
                                    <div className="font-bold text-lg">{product.product_name}</div>
                                    <div className="text-gray-500 text-sm flex justify-between mt-1">
                                        <span>{product.brand_name}</span>
                                        <span className="bg-gray-100 px-2 rounded">{product.size}</span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
                                    <div className="font-bold text-lg">₹{product.unit_price}</div>

                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => updateQuantity(product, -1)}
                                            className={`btn p-1 rounded-full ${qty > 0 ? 'btn-primary' : 'btn-secondary'}`}
                                        >
                                            <Minus size={16} />
                                        </button>
                                        <span className={`w-6 text-center font-bold ${qty > 0 ? 'text-primary' : 'text-gray-300'}`}>
                                            {qty}
                                        </span>
                                        <button onClick={() => updateQuantity(product, 1)} className="btn btn-primary p-1 rounded-full"><Plus size={16} /></button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Sticky Cart Summary (Extreme Right) */}
            <div className="w-80 shrink-0 sticky-cart">
                <div className="card shadow-xl border-t-4 border-primary p-0 overflow-hidden">
                    <div className="p-4 bg-primary text-white flex items-center gap-2">
                        <ShoppingCart size={20} />
                        <span className="font-bold">Current Order</span>
                    </div>

                    <div className="p-4 max-h-[calc(100vh-250px)] overflow-y-auto cart-items bg-gray-50">
                        {Object.keys(cart).length === 0 && (
                            <div className="text-center py-8 text-gray-400">
                                <ShoppingCart size={48} className="mx-auto mb-2 opacity-20" />
                                <p>Cart is empty</p>
                            </div>
                        )}
                        {Object.values(cart).map((item: any) => (
                            <div key={item.product.product_id} className="flex justify-between text-sm mb-3 pb-3 border-b border-gray-200 last:border-0 last:mb-0 last:pb-0">
                                <div>
                                    <div className="font-medium text-gray-800">{item.product.product_name}</div>
                                    <div className="text-xs text-gray-500">{item.quantity} x ₹{item.product.unit_price}</div>
                                </div>
                                <div className="font-bold text-gray-700">₹{Number(item.product.unit_price) * item.quantity}</div>
                            </div>
                        ))}
                    </div>

                    <div className="p-4 bg-white border-t border-gray-200">
                        <div className="flex justify-between items-center mb-4">
                            <span className="text-gray-500 font-medium">Total</span>
                            <span className="text-2xl font-bold text-primary">₹{totalAmount}</span>
                        </div>
                        <button
                            onClick={handleOrder}
                            disabled={isSubmitting || totalAmount === 0}
                            className={`btn btn-primary w-full py-3 text-lg ${isSubmitting || totalAmount === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            {isSubmitting ? 'Processing...' : 'Confirm Order'}
                        </button>
                    </div>
                </div>
            </div>

            <style jsx>{`
           .grid { display: grid; }
           .sticky-cart { position: sticky; top: 1rem; height: fit-content; }
         `}</style>
        </div>
    );
}
