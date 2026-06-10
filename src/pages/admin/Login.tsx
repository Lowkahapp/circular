import React, { useState } from 'react';

export default function AdminLogin({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email === 'admin@rasoi.com' && password === 'admin123') {
        onLogin();
    } else {
        alert('Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl shadow-sm border border-brand-sand w-full max-w-sm space-y-4">
        <h2 className="text-2xl font-black text-brand-charcoal">Admin Login</h2>
        <input 
          type="email" 
          placeholder="Email" 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-3 rounded-xl border border-brand-sand"
        />
        <input 
          type="password" 
          placeholder="Password" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-3 rounded-xl border border-brand-sand"
        />
        <button className="w-full bg-brand-green text-white p-3 rounded-xl font-bold">Login</button>
      </form>
    </div>
  );
}
