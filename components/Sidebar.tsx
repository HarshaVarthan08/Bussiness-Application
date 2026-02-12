'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Map, ShoppingBag, PlusCircle, ShoppingCart, History, FileText, LogOut, User, DollarSign, Settings, LayoutDashboard } from 'lucide-react';
import { useCart } from './CartContext';

export default function Sidebar({ role }: { role?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useCart();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    logout(); // clear context
    router.push('/login');
    router.refresh();
  };

  const menuItems = [
    // Common Items (Admin can also see them for testing, or maybe hide flow?)
    // Prompt says Admin-only visible ONLY to Admin. Staff ONLY see Staff stuff.
    // Usually Admin needs to see user flow too. I will show core flow to all for now, 
    // but strictly hide Admin items from Staff.
    { name: 'Dashboard', icon: LayoutDashboard, href: '/staff/dashboard' }, // Using History icon for now or LayoutDashboard
    { name: 'Areas', icon: Map, href: '/staff/areas' },
    { name: 'Shops', icon: ShoppingBag, href: '/staff/shops' },
    { name: 'New Order', icon: PlusCircle, href: '/staff/orders/new' },
    { name: 'Cart', icon: ShoppingCart, href: '/staff/cart' },
    { name: 'Orders History', icon: History, href: '/staff/orders' },
    { name: 'Invoices', icon: FileText, href: '/staff/invoices' },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>Oil Manager</h2>
        {role && <div className="text-xs text-gray-500 mt-1 font-mono">Role: {role}</div>}
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button onClick={handleLogout} className="nav-item logout-btn">
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>

      <style jsx>{`
        .sidebar {
          width: 250px;
          background: white;
          border-right: 1px solid var(--border-color);
          height: 100vh;
          position: fixed;
          left: 0;
          top: 0;
          display: flex;
          flex-direction: column;
          z-index: 50;
        }

        .sidebar-header {
          padding: 1.5rem;
          border-bottom: 1px solid var(--border-color);
        }

        .sidebar-header h2 {
          color: var(--primary-color);
          font-weight: 700;
          font-size: 1.25rem;
        }

        .sidebar-nav {
          flex: 1;
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1rem;
          border-radius: var(--radius);
          color: var(--text-secondary);
          transition: all 0.2s;
        }

        .nav-item:hover {
          background: var(--background-color);
          color: var(--primary-color);
        }

        .nav-item.active {
          background: rgba(37, 99, 235, 0.1);
          color: var(--primary-color);
          font-weight: 500;
        }

        .sidebar-footer {
          padding: 1rem;
          border-top: 1px solid var(--border-color);
        }

        .logout-btn {
          width: 100%;
          border: none;
          background: none;
          color: var(--danger-color);
        }
        
        .logout-btn:hover {
          background: rgba(239, 68, 68, 0.1);
          color: var(--danger-color);
        }
      `}</style>
    </aside>
  );
}
