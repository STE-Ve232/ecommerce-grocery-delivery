import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { X, User, Mail, Lock } from 'lucide-react';

const AuthModal: React.FC = () => {
  const { authModalOpen, setAuthModalOpen, authMode, setAuthMode, signIn, signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!authModalOpen) return null;

  const reset = () => { setEmail(''); setPassword(''); setName(''); setError(''); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = authMode === 'signin'
      ? await signIn(email, password)
      : await signUp(email, password, name);
    setLoading(false);
    if (res.error) {
      setError(res.error);
    } else {
      reset();
      setAuthModalOpen(false);
    }
  };

  const switchMode = () => {
    setAuthMode(authMode === 'signin' ? 'signup' : 'signin');
    setError('');
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={() => setAuthModalOpen(false)} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-4 right-4 p-1 hover:bg-slate-100 rounded"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="p-8">
          <div className="mb-6 text-center">
            <div className="bg-gradient-to-br from-orange-500 to-red-500 text-white font-extrabold h-14 w-14 rounded-xl flex items-center justify-center mx-auto mb-3">
              OS
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              {authMode === 'signin' ? 'Welcome Back' : 'Create Your Account'}
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              {authMode === 'signin' ? 'Sign in to track orders and reorder fast' : 'Join OneStop for same-day delivery'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {authMode === 'signup' && (
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full pl-11 pr-4 py-3 border-2 border-slate-200 focus:border-orange-500 rounded-lg outline-none"
                />
              </div>
            )}
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full pl-11 pr-4 py-3 border-2 border-slate-200 focus:border-orange-500 rounded-lg outline-none"
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 characters)"
                className="w-full pl-11 pr-4 py-3 border-2 border-slate-200 focus:border-orange-500 rounded-lg outline-none"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold h-12"
            >
              {loading ? 'Please wait...' : authMode === 'signin' ? 'Sign In' : 'Create Account'}
            </Button>
          </form>

          <div className="text-center text-sm text-slate-600 mt-6">
            {authMode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={switchMode} className="text-orange-600 font-semibold hover:underline">
              {authMode === 'signin' ? 'Sign Up' : 'Sign In'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
