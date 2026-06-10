import React from 'react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      <nav className="w-64 bg-brand-charcoal text-white p-6 hidden md:block">
        <h2 className="text-xl font-bold mb-8 text-brand-green">Ozooba Admin</h2>
        <ul className="space-y-4">
          <li><a href="/admin/dashboard" className="hover:text-brand-green">Dashboard</a></li>
          <li><a href="/admin/cooks" className="hover:text-brand-green">Cook Management</a></li>
          <li><a href="/admin/orders" className="hover:text-brand-green">Order Management</a></li>
          <li><a href="/admin/payouts" className="hover:text-brand-green">Payouts</a></li>
          <li><a href="/admin/settings" className="hover:text-brand-green">Settings</a></li>
        </ul>
      </nav>
      <main className="flex-1 p-8">
        {children}
      </main>
    </div>
  );
}
