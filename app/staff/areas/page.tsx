'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/CartContext';
import { MapPin, ChevronRight } from 'lucide-react';

export default function AreasPage() {
    const [areas, setAreas] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const { setArea } = useCart();
    const router = useRouter();


    useEffect(() => {
        const abortController = new AbortController();

        fetch('/api/areas', { signal: abortController.signal })
            .then(res => res.json())
            .then(data => {
                setAreas(data);
                setLoading(false);
            })
            .catch(err => {
                if (err.name !== 'AbortError') {
                    console.error('Error fetching areas:', err);
                }
                setLoading(false);
            });

        return () => abortController.abort();
    }, []);

    const handleSelect = (area: any) => {
        setArea(area.area_id, area.area_name);
        router.push('/staff/shops');
    };

    if (loading) {
        return (
            <div style={{ padding: '2rem' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>Loading...</h1>
            </div>
        );
    }

    return (
        <div style={{ padding: '2rem', maxWidth: '1200px' }}>
            <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', marginBottom: '0.5rem', color: '#1e293b' }}>
                Select Area
            </h1>
            <p style={{ color: '#64748b', marginBottom: '2rem', fontSize: '0.875rem' }}>
                Step 1 of 4 • Choose your delivery area
            </p>

            {areas.length === 0 ? (
                <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
                    <p style={{ color: '#64748b' }}>No areas found. Please contact administrator.</p>
                </div>
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                    gap: '1.5rem'
                }}>
                    {areas.map(area => (
                        <div
                            key={area.area_id}
                            onClick={() => handleSelect(area)}
                            className="card"
                            style={{
                                padding: '1.5rem',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.borderColor = '#3b82f6';
                                e.currentTarget.style.transform = 'translateY(-2px)';
                                e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0,0,0,0.1)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.borderColor = '#e2e8f0';
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.1)';
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{
                                    backgroundColor: '#dbeafe',
                                    padding: '0.75rem',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <MapPin size={24} color="#3b82f6" />
                                </div>
                                <span style={{ fontWeight: '600', fontSize: '1.125rem', color: '#1e293b' }}>
                                    {area.area_name}
                                </span>
                            </div>
                            <ChevronRight size={20} color="#94a3b8" />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
