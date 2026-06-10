import React from 'react';
import AdminLayout from '../../components/AdminLayout';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const data = [
  { name: 'Mon', orders: 40, revenue: 4000 },
  { name: 'Tue', orders: 30, revenue: 3000 },
  { name: 'Wed', orders: 20, revenue: 2000 },
  { name: 'Thu', orders: 27, revenue: 2700 },
  { name: 'Fri', orders: 18, revenue: 1800 },
  { name: 'Sat', orders: 23, revenue: 2300 },
  { name: 'Sun', orders: 34, revenue: 3400 },
];

export default function AdminDashboard() {
  return (
    <AdminLayout>
      <h1 className="text-2xl font-black mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-brand-sand">
            <h3 className="text-sm font-bold text-gray-500">Total Orders (Today)</h3>
            <p className="text-3xl font-black mt-2">42</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-brand-sand">
            <h3 className="text-sm font-bold text-gray-500">Active Cooks</h3>
            <p className="text-3xl font-black mt-2">12</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-brand-sand">
            <h3 className="text-sm font-bold text-gray-500">Pending Cooks</h3>
            <p className="text-3xl font-black mt-2 text-brand-terracotta">3</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-brand-sand">
          <h3 className="text-lg font-black mb-4">Orders (7 Days)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="orders" fill="#1b4332" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-brand-sand">
          <h3 className="text-lg font-black mb-4">Revenue (7 Days)</h3>
           <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="#772e25" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </AdminLayout>
  );
}
