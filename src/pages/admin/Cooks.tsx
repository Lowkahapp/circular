import React, { useState } from 'react';
import AdminLayout from '../../components/AdminLayout';

export default function AdminCooks() {
  const [tab, setTab] = useState<'pending' | 'all'>('pending');

  return (
    <AdminLayout>
      <h1 className="text-2xl font-black mb-6">Cook Management</h1>
      
      <div className="flex gap-4 mb-6">
        <button className={`pb-2 ${tab === 'pending' ? 'border-b-2 border-brand-green font-bold' : ''}`} onClick={() => setTab('pending')}>Pending Verification</button>
        <button className={`pb-2 ${tab === 'all' ? 'border-b-2 border-brand-green font-bold' : ''}`} onClick={() => setTab('all')}>All Cooks</button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-brand-sand p-6">
        {tab === 'pending' ? (
          <p>Pending cooks list...</p>
        ) : (
          <p>All cooks table...</p>
        )}
      </div>
    </AdminLayout>
  );
}
