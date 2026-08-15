import React, { useState } from 'react';
import { Mail, Lock, LogIn, ArrowRight, Compass } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const LoginPage: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const { login } = useAuth();
  const { addToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      addToast(`Welcome back! Signed in successfully.`, 'success');
      onNavigate('dashboard');
    } else {
      addToast(res.message || 'Login failed. Please check your credentials.', 'error');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20 animate-fade-in">
      <Card className="p-8 border-slate-800 space-y-6 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-sky-500/10 text-sky-400 mx-auto flex items-center justify-center">
            <Compass className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-extrabold text-white">Sign In to Travel Budget AI</h2>
          <p className="text-xs text-slate-400">Access your saved trip itineraries and personalized AI optimizations</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Email Address</label>
            <input
              type="email"
              placeholder="Enter your registered email"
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
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-sky-500"
              required
            />
          </div>

          <div className="flex justify-between items-center text-xs">
            <button type="button" onClick={() => onNavigate('forgot-password')} className="text-sky-400 hover:underline">
              Forgot password?
            </button>
          </div>

          <Button type="submit" variant="gradient" className="w-full justify-center" disabled={loading}>
            <LogIn className="w-4 h-4 mr-2" /> {loading ? 'Signing In...' : 'Sign In'}
          </Button>
        </form>

        <div className="text-center text-xs text-slate-400 pt-4 border-t border-slate-800">
          Don't have an account?{' '}
          <button onClick={() => onNavigate('signup')} className="text-sky-400 font-bold hover:underline">
            Register Account
          </button>
        </div>
      </Card>
    </div>
  );
};