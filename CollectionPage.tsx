import React, { useEffect, useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import CartDrawer from '@/components/CartDrawer';
import { SlidersHorizontal } from 'lucide-react';

const CollectionPage: React.FC = () => {
  const { handle } = useParams<{ handle: string }>();
  const [collection, setCollection] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('manual');
  const [maxPrice, setMaxPrice] = useState(100000);
  const [priceFilter, setPriceFilter] = useState(100000);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  useEffect(() => {
    const load = async () => {
      if (!handle) return;
      setLoading(true);

      const { data: col } = await supabase
        .from('ecom_collections')
        .select('*')
        .eq('handle', handle)
        .single();

      if (!col) {
        setLoading(false);
        return;
      }
      setCollection(col);

      const { data: links } = await supabase
        .from('ecom_product_collections')
        .select('product_id, position')
        .eq('collection_id', col.id)
        .order('position');

      if (!links || links.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }

      const ids = links.map((l) => l.product_id);
      const { data: prods } = await supabase
        .from('ecom_products')
        .select('*')
        .in('id', ids)
        .eq('status', 'active');

      const sorted = ids.map((id) => prods?.find((p) => p.id === id)).filter(Boolean) as any[];
      setProducts(sorted);
      const max = Math.max(...sorted.map((p: any) => p.price || 0), 10000);
      setMaxPrice(max);
      setPriceFilter(max);
      setLoading(false);
    };
    load();
  }, [handle]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.tags?.forEach((t: string) => set.add(t)));
    return Array.from(set);
  }, [products]);

  const filtered = useMemo(() => {
    let list = products.filter((p) => p.price <= priceFilter);
    if (selectedTags.length > 0) {
      list = list.filter((p) => selectedTags.some((t) => p.tags?.includes(t)));
    }
    switch (sortBy) {
      case 'price-asc':
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case 'alpha':
        list = [...list].sort((a, b) => a.name.localeCompare(b.name));
        break;
    }
    return list;
  }, [products, priceFilter, selectedTags, sortBy]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <CartDrawer />
      <main className="flex-1 bg-slate-50">
        {loading ? (
          <div className="max-w-7xl mx-auto px-6 py-20 text-center text-slate-500">Loading...</div>
        ) : !collection ? (
          <div className="max-w-7xl mx-auto px-6 py-20 text-center">
            <h1 className="text-2xl font-bold text-slate-900">Collection not found</h1>
          </div>
        ) : (
          <>
            <div className="bg-gradient-to-br from-slate-900 to-slate-700 text-white py-12">
              <div className="max-w-7xl mx-auto px-6">
                <h1 className="text-4xl font-extrabold mb-2">{collection.title}</h1>
                {collection.description && <p className="text-slate-300 max-w-2xl">{collection.description}</p>}
                <div className="mt-3 text-sm text-slate-400">{filtered.length} products</div>
              </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-8 grid md:grid-cols-[260px_1fr] gap-8">
              {/* Filters */}
              <aside className="bg-white rounded-xl p-5 h-fit sticky top-36">
                <div className="flex items-center gap-2 font-bold mb-4 text-slate-900">
                  <SlidersHorizontal className="w-4 h-4" /> Filters
                </div>

                <div className="mb-6">
                  <div className="text-sm font-semibold mb-2">Max Price</div>
                  <input
                    type="range"
                    min="0"
                    max={maxPrice}
                    step="100"
                    value={priceFilter}
                    onChange={(e) => setPriceFilter(Number(e.target.value))}
                    className="w-full accent-orange-500"
                  />
                  <div className="text-sm text-slate-600 mt-1">
                    Up to <span className="font-bold text-slate-900">KSh {(priceFilter / 100).toLocaleString()}</span>
                  </div>
                </div>

                {allTags.length > 0 && (
                  <div>
                    <div className="text-sm font-semibold mb-2">Tags</div>
                    <div className="space-y-2">
                      {allTags.map((tag) => (
                        <label key={tag} className="flex items-center gap-2 text-sm cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedTags.includes(tag)}
                            onChange={() => toggleTag(tag)}
                            className="accent-orange-500"
                          />
                          <span className="capitalize">{tag}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </aside>

              {/* Products */}
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="text-sm text-slate-600">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="manual">Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="alpha">Alphabetical</option>
                  </select>
                </div>

                {filtered.length === 0 ? (
                  <div className="bg-white rounded-xl p-12 text-center text-slate-500">
                    No products match your filters.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                    {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default CollectionPage;
