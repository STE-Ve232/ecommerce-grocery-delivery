import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, Menu, X, MapPin, Phone, User, Package, LogOut, ChevronDown } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';

const Header: React.FC = () => {
  const { cartCount, setCartOpen } = useCart();
  const { user, customer, signOut, setAuthModalOpen, setAuthMode } = useAuth();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [collections, setCollections] = useState<any[]>([]);
  const accountRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    supabase
      .from('ecom_collections')
      .select('id, title, handle')
      .eq('is_visible', true)
      .then(({ data }) => setCollections(data || []));
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const t = setTimeout(async () => {
      const { data } = await supabase
        .from('ecom_products')
        .select('id, name, handle, images, price')
        .ilike('name', `%${query}%`)
        .eq('status', 'active')
        .limit(6);
      setSuggestions(data || []);
    }, 200);
    return () => clearTimeout(t);
  }, [query]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query)}`);
      setSuggestions([]);
    }
  };

  const openAuth = (mode: 'signin' | 'signup') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const mainNav = collections.slice(0, 6);

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      {/* Top bar */}
      <div className="bg-slate-900 text-white text-xs">
        <div className="max-w-7xl mx-auto px-6 py-2 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> Delivering across Nairobi</span>
            <span className="hidden md:flex items-center gap-1"><Phone className="w-3 h-3" /> 0700 123 456</span>
          </div>
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <Link to="/account" className="hover:text-orange-400">My Orders</Link>
            ) : (
              <button onClick={() => openAuth('signin')} className="hover:text-orange-400">Sign In</button>
            )}
            <Link to="/collections/deals" className="hover:text-orange-400">Today's Deals</Link>
            <span>M-Pesa • Card • COD</span>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="bg-gradient-to-br from-orange-500 to-red-500 text-white font-extrabold h-10 w-10 rounded-lg flex items-center justify-center">
              OS
            </div>
            <div className="hidden sm:block">
              <div className="font-extrabold text-slate-900 text-lg leading-tight">OneStop</div>
              <div className="text-xs text-slate-500 leading-tight">Supermarket</div>
            </div>
          </Link>

          <form onSubmit={handleSearch} className="flex-1 relative max-w-2xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for groceries, electronics, fashion..."
                className="w-full pl-12 pr-24 py-3 border-2 border-slate-200 focus:border-orange-500 rounded-full outline-none text-sm"
              />
              <Button
                type="submit"
                className="absolute right-1 top-1/2 -translate-y-1/2 bg-orange-500 hover:bg-orange-600 rounded-full h-10 px-5"
              >
                Search
              </Button>
            </div>
            {suggestions.length > 0 && (
              <div className="absolute top-full mt-2 left-0 right-0 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden z-50">
                {suggestions.map((p) => (
                  <Link
                    key={p.id}
                    to={`/products/${p.handle}`}
                    onClick={() => { setQuery(''); setSuggestions([]); }}
                    className="flex items-center gap-3 p-3 hover:bg-slate-50 border-b border-slate-100 last:border-0"
                  >
                    {p.images?.[0] && <img src={p.images[0]} alt="" className="w-10 h-10 object-cover rounded" />}
                    <div className="flex-1">
                      <div className="text-sm font-medium text-slate-900">{p.name}</div>
                      <div className="text-xs text-orange-600 font-semibold">KSh {(p.price / 100).toLocaleString()}</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </form>

          {/* My Account dropdown */}
          <div className="relative hidden md:block" ref={accountRef}>
            {user ? (
              <>
                <button
                  onClick={() => setAccountOpen(!accountOpen)}
                  className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-full transition"
                >
                  <div className="bg-orange-500 text-white w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold">
                    {(customer?.name?.[0] || user.email[0]).toUpperCase()}
                  </div>
                  <span className="text-sm font-semibold text-slate-900 max-w-[100px] truncate">
                    {customer?.name?.split(' ')[0] || 'Account'}
                  </span>
                  <ChevronDown className="w-4 h-4 text-slate-500" />
                </button>
                {accountOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50">
                    <div className="p-4 border-b border-slate-100">
                      <div className="font-semibold text-slate-900 truncate">{customer?.name || 'Welcome'}</div>
                      <div className="text-xs text-slate-500 truncate">{user.email}</div>
                    </div>
                    <div className="py-2">
                      <Link
                        to="/account"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 text-sm text-slate-700"
                      >
                        <User className="w-4 h-4" /> My Account
                      </Link>
                      <Link
                        to="/account"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 text-sm text-slate-700"
                      >
                        <Package className="w-4 h-4" /> My Orders
                      </Link>
                    </div>
                    <div className="border-t border-slate-100 py-2">
                      <button
                        onClick={async () => { setAccountOpen(false); await signOut(); navigate('/'); }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-red-50 text-sm text-red-600"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <button
                onClick={() => openAuth('signin')}
                className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-full transition"
              >
                <User className="w-5 h-5 text-slate-700" />
                <span className="text-sm font-semibold text-slate-900">Sign In</span>
              </button>
            )}
          </div>

          <button
            onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-2 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-full transition"
          >
            <ShoppingCart className="w-5 h-5 text-slate-700" />
            <span className="hidden md:inline text-sm font-semibold text-slate-900">Cart</span>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs font-bold rounded-full h-5 min-w-5 px-1 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          <button
            className="md:hidden p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Nav menu */}
        <nav className="border-t border-slate-100 hidden md:block">
          <div className="max-w-7xl mx-auto px-6">
            <ul className="flex items-center gap-1 text-sm font-medium">
              <li>
                <Link to="/" className="inline-block px-4 py-3 text-slate-700 hover:text-orange-500 hover:bg-orange-50 border-b-2 border-transparent hover:border-orange-500 transition">
                  Home
                </Link>
              </li>
              {mainNav.map((c) => (
                <li key={c.id}>
                  <Link
                    to={`/collections/${c.handle}`}
                    className="inline-block px-4 py-3 text-slate-700 hover:text-orange-500 hover:bg-orange-50 border-b-2 border-transparent hover:border-orange-500 transition"
                  >
                    {c.title}
                  </Link>
                </li>
              ))}
              <li className="ml-auto">
                <Link to="/collections/deals" className="inline-flex items-center gap-1 px-4 py-3 text-orange-600 font-bold hover:text-orange-700">
                  Today's Deals
                </Link>
              </li>
            </ul>
          </div>
        </nav>

        {mobileOpen && (
          <div className="md:hidden border-t border-slate-100 bg-white">
            {user ? (
              <div className="px-6 py-3 border-b border-slate-100">
                <Link to="/account" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 text-slate-700 font-semibold">
                  <User className="w-4 h-4" /> My Account
                </Link>
              </div>
            ) : (
              <div className="px-6 py-3 border-b border-slate-100 flex gap-2">
                <Button size="sm" onClick={() => { openAuth('signin'); setMobileOpen(false); }} className="flex-1 bg-orange-500 hover:bg-orange-600">Sign In</Button>
                <Button size="sm" variant="outline" onClick={() => { openAuth('signup'); setMobileOpen(false); }} className="flex-1">Sign Up</Button>
              </div>
            )}
            <div className="px-6 py-4 grid grid-cols-2 gap-2">
              {collections.map((c) => (
                <Link
                  key={c.id}
                  to={`/collections/${c.handle}`}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 text-sm text-slate-700 hover:bg-orange-50 rounded"
                >
                  {c.title}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
