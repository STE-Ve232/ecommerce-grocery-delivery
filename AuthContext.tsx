import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from '@/components/ui/use-toast';

interface AuthContextType {
  user: any;
  customer: any;
  loading: boolean;
  signUp: (email: string, password: string, name: string) => Promise<{ error?: string }>;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  refreshCustomer: () => Promise<void>;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  authMode: 'signin' | 'signup';
  setAuthMode: (mode: 'signin' | 'signup') => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  customer: null,
  loading: true,
  signUp: async () => ({}),
  signIn: async () => ({}),
  signOut: async () => {},
  refreshCustomer: async () => {},
  authModalOpen: false,
  setAuthModalOpen: () => {},
  authMode: 'signin',
  setAuthMode: () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any>(null);
  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  const loadCustomer = async (email: string, name?: string) => {
    // Upsert customer record
    const { data } = await supabase
      .from('ecom_customers')
      .upsert({ email, name: name || email.split('@')[0] }, { onConflict: 'email' })
      .select('*')
      .single();
    setCustomer(data);
  };

  const refreshCustomer = async () => {
    if (!user?.email) return;
    const { data } = await supabase
      .from('ecom_customers')
      .select('*')
      .eq('email', user.email)
      .single();
    setCustomer(data);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user?.email) {
        loadCustomer(session.user.email, session.user.user_metadata?.name);
      }
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user?.email) {
        loadCustomer(session.user.email, session.user.user_metadata?.name);
      } else {
        setCustomer(null);
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, name: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) return { error: error.message };
    if (data.user) {
      await loadCustomer(email, name);
      toast({ title: 'Welcome!', description: 'Your account has been created.' });
    }
    return {};
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    toast({ title: 'Welcome back!', description: 'You are now signed in.' });
    return {};
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setCustomer(null);
    toast({ title: 'Signed out' });
  };

  return (
    <AuthContext.Provider
      value={{
        user, customer, loading, signUp, signIn, signOut, refreshCustomer,
        authModalOpen, setAuthModalOpen, authMode, setAuthMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
