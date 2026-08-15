import React, { useState } from 'react';
import { Mail, ArrowLeft, KeyRound } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';

export const ForgotPasswordPage: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const { addToast } = useToast();
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addToast('Password reset link sent to your email!', 'success');
    onNavigate('login');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20 animate-fade-in">
      <Card className="p-8 border-slate-800 space-y-6 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 mx-auto flex items-center justify-center">
            <KeyRound className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-extrabold text-white">Reset Password</h2>
          <p className="text-xs text-slate-400">Enter your email and we'll send you a recovery link</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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

          <Button type="submit" variant="gradient" className="w-full justify-center">
            Send Reset Link
          </Button>
        </form>

        <div className="text-center text-xs text-slate-400 pt-4 border-t border-slate-800">
          <button onClick={() => onNavigate('login')} className="text-slate-300 font-bold hover:underline flex items-center justify-center mx-auto gap-1">
            <ArrowLeft className="w-4 h-4" /> Back to Sign In
          </button>
        </div>
      </Card>
    </div>
  );
};
