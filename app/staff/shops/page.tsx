'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/CartContext';
import { Store, ChevronRight, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function ShopsPage() {
    const [shops, setShops] = useState<any[]>([]);
    const { areaId, areaName, setShop } = useCart();
    const router = useRouter();

    useEffect(() => {
        if (!areaId) {
            router.push('/staff/areas'); // Guard
            return;
        }
        fetch(`/api/shops?areaId=${areaId}`).then(res => res.json()).then(setShops);
    }, [areaId, router]);

    const handleSelect = (shop: any) => {
        setShop(shop.shop_id, shop.shop_name);
        router.push('/staff/orders/categories');
    };

    if (!areaId) return null;

    return (
        <div>
            <div className="flex items-center gap-4 mb-6">
                <Link href="/staff/areas" className="btn btn-secondary"><ArrowLeft size={16} /></Link>
                <div>
                    <h1 className="text-2xl font-bold">Select Shop</h1>
                    <p className="text-gray-500">Area: <span className="font-semibold text-black">{areaName}</span> • Step 2 of 4</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {shops.map(shop => (
                    <div
                        key={shop.shop_id}
                        onClick={() => handleSelect(shop)}
                        className="card p-6 cursor-pointer hover:border-blue-500 hover:shadow-lg transition-all flex items-center justify-between group"
                    >
                        <div className="flex items-center gap-4">
                            <div className="bg-green-100 p-3 rounded-full text-green-600">
                                <Store size={24} />
                            </div>
                            <div>
                                <div className="font-bold text-lg">{shop.shop_name}</div>
                                <div className="text-sm text-gray-500">{shop.owner_name}</div>
                                <div className="text-xs text-gray-400 mt-1">{shop.phone_number}</div>
                                <div className="text-sm font-bold text-primary mt-2">Total Balance: ₹{shop.current_balance}</div>
                            </div>
                        </div>
                        <ChevronRight className="text-gray-400 group-hover:text-blue-500" />
                    </div>
                ))}
                {shops.length === 0 && <p>No shops found in this area.</p>}
            </div>

            <style jsx>{`
        .grid { display: grid; }
        .gap-6 { gap: 1.5rem; }
      `}</style>
        </div>
    );
}
