import React, { useState } from 'react';
import { User, Mail, Globe, Lock, ShieldCheck, Save, LogOut } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { useToast } from '../context/ToastContext';

export const ProfileSettingsPage: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const { user, logout, updateProfile } = useAuth();
  const { currency, setCurrency } = useCurrency();
  const { addToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name, email });
    addToast('Profile updated successfully!', 'success');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8 animate-fade-in">
      <div className="flex justify-between items-center bg-slate-900/90 p-6 rounded-3xl border border-slate-800">
        <div>
          <Badge variant="purple" className="mb-2">Account Management</Badge>
          <h1 className="text-3xl font-extrabold text-white">Profile & Preferences</h1>
          <p className="text-xs text-slate-400 mt-1">Manage your profile, preferred currency, and security settings</p>
        </div>
        <Button variant="danger" size="sm" onClick={() => { logout(); onNavigate('home'); }}>
          <LogOut className="w-4 h-4 mr-2" /> Sign Out
        </Button>
      </div>

      <Card className="p-8 border-slate-800 space-y-6">
        <h3 className="text-xl font-bold text-white">Personal Information</h3>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Display Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Default Display Currency</label>
            <select
              value={currency}
              onChange={e => setCurrency(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-sky-500"
            >
              <option value="INR">INR (₹) - Indian Rupee</option>
              <option value="USD">USD (\$) - US Dollar</option>
              <option value="EUR">EUR (€) - Euro</option>
              <option value="GBP">GBP (£) - British Pound</option>
              <option value="AED">AED (AED) - UAE Dirham</option>
              <option value="JPY">JPY (¥) - Japanese Yen</option>
            </select>
          </div>

          <Button type="submit" variant="gradient" size="md">
            <Save className="w-4 h-4 mr-2" /> Save Changes
          </Button>
        </form>
      </Card>
    </div>
  );
};
