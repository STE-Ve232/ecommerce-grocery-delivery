import React, { useEffect, useState } from 'react';
import Header from './Header';
import Hero from './Hero';
import CategoryGrid from './CategoryGrid';
import ProductSection from './ProductSection';
import Footer from './Footer';
import { supabase } from '@/lib/supabase';
import { Link } from 'react-router-dom';

const AppLayout: React.FC = () => {
  const [featured, setFeatured] = useState<any[]>([]);
  const [deals, setDeals] = useState<any[]>([]);
  const [grocery, setGrocery] = useState<any[]>([]);
  const [electronics, setElectronics] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      const { data: products } = await supabase
        .from('ecom_products')
        .select('*')
        .eq('status', 'active');
      if (!products) return;

      setFeatured(products.filter((p) => p.tags?.includes('featured')).slice(0, 8));
      setDeals(products.filter((p) => p.tags?.includes('deals')).slice(0, 8));
      setGrocery(products.filter((p) => ['Fresh Produce', 'Bakery', 'Dairy', 'Pantry'].includes(p.product_type)).slice(0, 8));
      setElectronics(products.filter((p) => ['Phones', 'Audio', 'Computers', 'TV', 'Wearables'].includes(p.product_type)).slice(0, 8));
    };
    load();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1">
        <Hero />
        <CategoryGrid />

        <ProductSection
          title="Today's Hottest Deals"
          subtitle="Limited Time"
          products={deals}
          viewAllHref="/collections/deals"
          accent="text-orange-500"
        />

        {/* Promo banner */}
        <section className="py-8 bg-white">
          <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-4">
            <Link to="/collections/grocery" className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 text-white p-6 h-40 flex flex-col justify-between group">
              <div>
                <div className="text-sm font-bold opacity-80 uppercase tracking-wide">Fresh</div>
                <div className="text-2xl font-extrabold">Same-Day Groceries</div>
              </div>
              <div className="text-sm font-semibold group-hover:underline">Shop Now →</div>
            </Link>
            <Link to="/collections/electronics" className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-6 h-40 flex flex-col justify-between group">
              <div>
                <div className="text-sm font-bold opacity-80 uppercase tracking-wide">Tech</div>
                <div className="text-2xl font-extrabold">Up to 30% Off Electronics</div>
              </div>
              <div className="text-sm font-semibold group-hover:underline">Explore →</div>
            </Link>
            <Link to="/collections/fashion" className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 to-rose-600 text-white p-6 h-40 flex flex-col justify-between group">
              <div>
                <div className="text-sm font-bold opacity-80 uppercase tracking-wide">Style</div>
                <div className="text-2xl font-extrabold">New Fashion Arrivals</div>
              </div>
              <div className="text-sm font-semibold group-hover:underline">Discover →</div>
            </Link>
          </div>
        </section>

        <ProductSection
          title="Fresh Arrivals from the Grocery Aisle"
          subtitle="Everyday Essentials"
          products={grocery}
          viewAllHref="/collections/grocery"
          accent="text-green-600"
        />

        <ProductSection
          title="Trending Electronics"
          subtitle="Powered Up"
          products={electronics}
          viewAllHref="/collections/electronics"
          accent="text-blue-600"
        />

        <ProductSection
          title="Featured Picks"
          subtitle="Curated For You"
          products={featured}
          accent="text-orange-500"
        />

        {/* How it works */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-12">
              <div className="text-orange-500 font-bold text-sm tracking-widest uppercase mb-2">How It Works</div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900">Shopping Made Effortless</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              {[
                { n: '1', t: 'Discover', d: 'Browse every department from one homepage' },
                { n: '2', t: 'Browse & Filter', d: 'Narrow by price, brand, delivery speed' },
                { n: '3', t: 'Mixed Cart', d: 'Add perishables & electronics together' },
                { n: '4', t: 'Checkout', d: 'Pay with M-Pesa, card, or cash on delivery' },
                { n: '5', t: 'Track & Reorder', d: 'Live tracking and one-tap reorders' },
              ].map((s) => (
                <div key={s.n} className="text-center relative">
                  <div className="bg-gradient-to-br from-orange-500 to-red-500 text-white w-12 h-12 rounded-full flex items-center justify-center font-extrabold text-lg mx-auto mb-3">
                    {s.n}
                  </div>
                  <div className="font-bold text-slate-900 mb-1">{s.t}</div>
                  <div className="text-sm text-slate-600">{s.d}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default AppLayout;
