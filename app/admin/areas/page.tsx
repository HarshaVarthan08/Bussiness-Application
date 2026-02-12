'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, Plus, MapPin, Store } from 'lucide-react';

export default function AreaShopManagement() {
    const [areas, setAreas] = useState<any[]>([]);
    const [shops, setShops] = useState<any[]>([]);
    const [selectedArea, setSelectedArea] = useState<string>('');

    // Forms
    const [newArea, setNewArea] = useState('');
    const [newShop, setNewShop] = useState({ name: '', owner: '', phone: '' });

    const router = useRouter();

    const fetchAll = () => {
        fetch('/api/areas').then(res => res.json()).then(setAreas);
        if (selectedArea) {
            fetch(`/api/shops?areaId=${selectedArea}`).then(res => res.json()).then(setShops);
        } else {
            setShops([]);
        }
    };

    useEffect(() => { fetchAll(); }, [selectedArea]);

    const addArea = async () => {
        if (!newArea) return;
        await fetch('/api/admin/areas', {
            method: 'POST',
            body: JSON.stringify({ areaName: newArea })
        });
        setNewArea('');
        fetchAll();
    };

    const deleteArea = async (id: number) => {
        if (!confirm('Delete Area? This might fail if shops exist.')) return;
        await fetch(`/api/admin/areas?id=${id}`, { method: 'DELETE' });
        fetchAll();
    };

    const addShop = async () => {
        if (!selectedArea || !newShop.name) return;
        await fetch('/api/admin/shops', {
            method: 'POST',
            body: JSON.stringify({
                shopName: newShop.name,
                areaId: selectedArea,
                ownerName: newShop.owner,
                phoneNumber: newShop.phone
            })
        });
        setNewShop({ name: '', owner: '', phone: '' });
        fetchAll();
    };

    const deleteShop = async (id: number) => {
        if (!confirm('Delete Shop?')) return;
        await fetch(`/api/admin/shops?id=${id}`, { method: 'DELETE' });
        fetchAll();
    };

    return (
        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Area Management */}
            <div>
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><MapPin /> Areas</h2>
                <div className="flex gap-2 mb-4">
                    <input className="input" placeholder="New Area Name" value={newArea} onChange={e => setNewArea(e.target.value)} />
                    <button onClick={addArea} className="btn btn-primary"><Plus /></button>
                </div>
                <div className="card max-h-[500px] overflow-y-auto">
                    {areas.map(a => (
                        <div key={a.area_id}
                            onClick={() => setSelectedArea(a.area_id)}
                            className={`p-3 border-b flex justify-between items-center cursor-pointer hover:bg-blue-50 ${selectedArea == a.area_id ? 'bg-blue-100 border-l-4 border-blue-500' : ''}`}
                        >
                            <span className="font-medium">{a.area_name}</span>
                            <button onClick={(e) => { e.stopPropagation(); deleteArea(a.area_id); }} className="text-red-400 hover:text-red-700">
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Shop Management */}
            <div>
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Store /> Shops {selectedArea ? `in Selected Area` : '(Select Area First)'}</h2>

                {selectedArea && (
                    <div className="flex flex-col gap-2 mb-4 p-4 bg-gray-50 rounded border">
                        <input className="input" placeholder="Shop Name" value={newShop.name} onChange={e => setNewShop({ ...newShop, name: e.target.value })} />
                        <div className="flex gap-2">
                            <input className="input" placeholder="Owner Name" value={newShop.owner} onChange={e => setNewShop({ ...newShop, owner: e.target.value })} />
                            <input className="input" placeholder="Phone" value={newShop.phone} onChange={e => setNewShop({ ...newShop, phone: e.target.value })} />
                        </div>
                        <button onClick={addShop} className="btn btn-primary mt-2">Add Shop</button>
                    </div>
                )}

                <div className="card max-h-[500px] overflow-y-auto">
                    {shops.length === 0 && <p className="text-gray-400 p-4 text-center">No shops found or Area not selected.</p>}
                    {shops.map(s => (
                        <div key={s.shop_id} className="p-4 border-b flex justify-between items-start">
                            <div>
                                <div className="font-bold">{s.shop_name}</div>
                                <div className="text-sm text-gray-500">{s.owner_name} • {s.phone_number}</div>
                                <div className="text-xs font-bold text-green-600 mt-1">Bal: ₹{s.current_balance}</div>
                            </div>
                            <button onClick={() => deleteShop(s.shop_id)} className="text-red-400 hover:text-red-700">
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
