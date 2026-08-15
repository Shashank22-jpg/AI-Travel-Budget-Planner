import React, { useState } from 'react';
import { User, Mail, Lock, UserPlus, Compass } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const SignUpPage: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const { signup } = useAuth();
  const { addToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      addToast('Please fill in all fields to create your account.', 'error');
      return;
    }

    setLoading(true);
    const res = await signup(name, email, password);
    setLoading(false);

    if (res.success) {
      addToast(`Account created for ${name}! Welcome to Travel Budget AI.`, 'success');
      onNavigate('dashboard');
    } else {
      addToast(res.message || 'Registration failed. Please try again.', 'error');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20 animate-fade-in">
      <Card className="p-8 border-slate-800 space-y-6 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 mx-auto flex items-center justify-center">
            <Compass className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-extrabold text-white">Register Account</h2>
          <p className="text-xs text-slate-400">Join Travel Budget AI to save and manage your trip plans</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Your Full Name</label>
            <input
              type="text"
              placeholder="e.g. Shashank R"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-sky-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Email Address</label>
            <input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-sky-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Password</label>
            <input
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-sky-500"
              required
            />
          </div>

          <Button type="submit" variant="gradient" className="w-full justify-center" disabled={loading}>
            <UserPlus className="w-4 h-4 mr-2" /> {loading ? 'Registering Account...' : 'Register Account'}
          </Button>
        </form>

        <div className="text-center text-xs text-slate-400 pt-4 border-t border-slate-800">
          Already registered?{' '}
          <button onClick={() => onNavigate('login')} className="text-sky-400 font-bold hover:underline">
            Sign In
          </button>
        </div>
      </Card>
    </div>
  );
};