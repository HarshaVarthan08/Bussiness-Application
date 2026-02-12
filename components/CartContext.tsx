'use client';

import { createContext, useContext, useState, useEffect } from 'react';

interface Product {
    product_id: number;
    product_name: string;
    brand_name: string;
    size: string;
    unit_price: string;
    category_name: string;
}

interface CartItem {
    product: Product;
    quantity: number;
}

interface User {
    userId: number;
    username: string;
    role: string;
}

interface CartContextType {
    cart: { [key: number]: CartItem };
    areaId: string;
    areaName: string;
    shopId: string;
    shopName: string;
    categoryId: string;
    categoryName: string;

    user: User | null;

    setArea: (id: string, name: string) => void;
    setShop: (id: string, name: string) => void;
    setCategory: (id: string, name: string) => void;

    updateQuantity: (product: Product, delta: number) => void;
    clearCart: () => void;
    logout: () => void;

    totalAmount: number;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [cart, setCart] = useState<{ [key: number]: CartItem }>({});

    const [areaId, setAreaId] = useState('');
    const [areaName, setAreaName] = useState('');

    const [shopId, setShopId] = useState('');
    const [shopName, setShopName] = useState('');

    const [categoryId, setCategoryId] = useState('');
    const [categoryName, setCategoryName] = useState('');

    const [user, setUser] = useState<User | null>(null);

    const [initialized, setInitialized] = useState(false);

    // Load from LocalStorage and Fetch User
    useEffect(() => {
        // 1. Fetch User Role
        fetch('/api/auth/me').then(res => {
            if (res.ok) return res.json();
            return null; // Not logged in
        }).then(userData => {
            if (userData && userData.userId) {
                setUser(userData);
            }
        }).catch(err => console.error("Auth check failed", err));

        // 2. Load Cart
        const saved = localStorage.getItem('oil_cart_state_v2');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                setCart(parsed.cart || {});
                setAreaId(parsed.areaId || '');
                setAreaName(parsed.areaName || '');
                setShopId(parsed.shopId || '');
                setShopName(parsed.shopName || '');
                setCategoryId(parsed.categoryId || '');
                setCategoryName(parsed.categoryName || '');
            } catch (e) {
                console.error('Failed to parse cart state');
            }
        }
        setInitialized(true);
    }, []);

    // Save to LocalStorage
    useEffect(() => {
        if (!initialized) return;
        localStorage.setItem('oil_cart_state_v2', JSON.stringify({
            cart, areaId, areaName, shopId, shopName, categoryId, categoryName
        }));
    }, [cart, areaId, areaName, shopId, shopName, categoryId, categoryName, initialized]);

    const setArea = (id: string, name: string) => {
        setAreaId(id);
        setAreaName(name);
        setShopId('');
        setShopName('');
        setCategoryId('');
        setCategoryName('');
        setCart({});
    };

    const setShop = (id: string, name: string) => {
        setShopId(id);
        setShopName(name);
        setCategoryId('');
        setCategoryName('');
        setCart({});
    };

    const setCategory = (id: string, name: string) => {
        setCategoryId(id);
        setCategoryName(name);
    };

    const updateQuantity = (product: Product, delta: number) => {
        setCart(prev => {
            const current = prev[product.product_id]?.quantity || 0;
            const newQty = Math.max(0, current + delta);

            const newCart = { ...prev };
            if (newQty === 0) {
                delete newCart[product.product_id];
            } else {
                newCart[product.product_id] = { product, quantity: newQty };
            }
            return newCart;
        });
    };

    const clearCart = () => setCart({});

    const logout = () => {
        localStorage.removeItem('oil_cart_state_v2');
        setCart({});
        setAreaId('');
        setAreaName('');
        setShopId('');
        setShopName('');
        setCategoryId('');
        setCategoryName('');
        setUser(null);
    }

    const totalAmount = Object.values(cart).reduce((sum, item) => {
        return sum + (Number(item.product.unit_price) * item.quantity);
    }, 0);

    return (
        <CartContext.Provider value={{
            cart, areaId, areaName, shopId, shopName, categoryId, categoryName, user,
            setArea, setShop, setCategory, updateQuantity, clearCart, logout, totalAmount
        }}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (!context) throw new Error('useCart must be used within CartProvider');
    return context;
}
