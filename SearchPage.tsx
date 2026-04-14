import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import ProductCard from '@/components/ProductCard';
import { supabase } from '@/lib/supabase';

const SearchPage: React.FC = () => {
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      if (!q) {
        setResults([]);
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from('ecom_products')
        .select('*')
        .or(`name.ilike.%${q}%,description.ilike.%${q}%,product_type.ilike.%${q}%`)
        .eq('status', 'active');
      setResults(data || []);
      setLoading(false);
    };
    run();
  }, [q]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <CartDrawer />
      <main className="flex-1 max-w-7xl mx-auto px-6 py-10 w-full">
        <h1 className="text-3xl font-extrabold mb-2">Search Results</h1>
        <p className="text-slate-600 mb-6">
          {loading ? 'Searching...' : `${results.length} result${results.length !== 1 ? 's' : ''} for "${q}"`}
        </p>
        {!loading && results.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center text-slate-500">
            No products found. Try different keywords.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {results.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default SearchPage;
