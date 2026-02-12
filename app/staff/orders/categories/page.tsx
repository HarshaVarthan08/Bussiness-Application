'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/CartContext';
import { Tag, ChevronRight, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function CategoriesPage() {
    const [categories, setCategories] = useState<any[]>([]);
    const { areaId, shopId, shopName, setCategory } = useCart();
    const router = useRouter();

    useEffect(() => {
        if (!shopId) {
            router.push('/staff/shops'); // Guard
            return;
        }
        fetch('/api/categories').then(res => res.json()).then(setCategories);
    }, [shopId, router]);

    const handleSelect = (cat: any) => {
        setCategory(cat.category_id, cat.category_name);
        router.push('/staff/orders/new');
    };

    if (!shopId) return null;

    return (
        <div>
            <div className="flex items-center gap-4 mb-6">
                <Link href="/staff/shops" className="btn btn-secondary"><ArrowLeft size={16} /></Link>
                <div>
                    <h1 className="text-2xl font-bold">Select Category</h1>
                    <p className="text-gray-500">Shop: <span className="font-semibold text-black">{shopName}</span> • Step 3 of 4</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {categories.map(cat => (
                    <div
                        key={cat.category_id}
                        onClick={() => handleSelect(cat)}
                        className="card p-8 cursor-pointer hover:border-blue-500 hover:shadow-lg transition-all flex flex-col items-center justify-center text-center gap-4 group h-48"
                    >
                        <div className="bg-purple-100 p-4 rounded-full text-purple-600 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                            <Tag size={32} />
                        </div>
                        <span className="font-bold text-xl">{cat.category_name}</span>
                    </div>
                ))}
            </div>

            <style jsx>{`
        .grid { display: grid; }
        .gap-6 { gap: 1.5rem; }
        .h-48 { height: 12rem; }
      `}</style>
        </div>
    );
}
