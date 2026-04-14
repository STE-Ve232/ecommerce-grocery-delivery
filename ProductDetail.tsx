import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { formatKES, isPerishable } from '@/lib/format';
import { Leaf, ShieldCheck, Truck, Minus, Plus, ChevronRight } from 'lucide-react';

const ProductDetail: React.FC = () => {
  const { handle } = useParams<{ handle: string }>();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const { addToCart, setCartOpen } = useCart();

  useEffect(() => {
    const load = async () => {
      if (!handle) return;
      setLoading(true);
      const { data } = await supabase
        .from('ecom_products')
        .select('*, variants:ecom_product_variants(*)')
        .eq('handle', handle)
        .single();
      setProduct(data);
      setLoading(false);
    };
    load();
    setQty(1);
  }, [handle]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 max-w-7xl mx-auto px-6 py-20 text-center">
          <h1 className="text-2xl font-bold">Product not found</h1>
          <Link to="/" className="text-orange-500 hover:underline mt-4 inline-block">← Back to home</Link>
        </main>
        <Footer />
      </div>
    );
  }

  const inStock = product.inventory_qty == null || product.inventory_qty > 0;
  const perishable = isPerishable(product);

  const handleAdd = () => {
    if (!inStock) return;
    addToCart({
      product_id: product.id,
      name: product.name,
      sku: product.sku || product.handle,
      price: product.price,
      image: product.images?.[0],
      perishable,
      product_type: product.product_type,
    }, qty);
    setCartOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <CartDrawer />
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-6 py-4 text-sm text-slate-500 flex items-center gap-1">
          <Link to="/" className="hover:text-orange-500">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-slate-900">{product.name}</span>
        </div>

        <div className="max-w-7xl mx-auto px-6 pb-12 grid md:grid-cols-2 gap-12">
          <div className="bg-slate-50 rounded-2xl p-8 aspect-square flex items-center justify-center">
            {product.images?.[0] && (
              <img src={product.images[0]} alt={product.name} className="max-w-full max-h-full object-contain" />
            )}
          </div>

          <div>
            <div className="text-sm text-orange-600 font-semibold uppercase tracking-wide mb-2">
              {product.product_type}
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-3">{product.name}</h1>
            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl font-extrabold text-slate-900">{formatKES(product.price)}</span>
              {perishable && (
                <span className="bg-green-100 text-green-700 text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1">
                  <Leaf className="w-3 h-3" /> Fresh • Same-day delivery
                </span>
              )}
            </div>

            <p className="text-slate-600 leading-relaxed mb-6">{product.description}</p>

            {product.metadata && Object.keys(product.metadata).length > 0 && (
              <div className="bg-slate-50 rounded-lg p-4 mb-6 space-y-1 text-sm">
                {Object.entries(product.metadata).map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <span className="text-slate-500 capitalize">{k.replace(/_/g, ' ')}</span>
                    <span className="text-slate-900 font-medium">{String(v)}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center gap-4 mb-6">
              <span className="font-semibold text-slate-900">Quantity</span>
              <div className="flex items-center border-2 border-slate-200 rounded-lg">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-2 hover:bg-slate-50">
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 font-bold">{qty}</span>
                <button onClick={() => setQty(qty + 1)} className="px-3 py-2 hover:bg-slate-50">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <span className={`text-sm font-semibold ${inStock ? 'text-green-600' : 'text-red-600'}`}>
                {inStock ? '✓ In Stock' : 'Out of Stock'}
              </span>
            </div>

            <div className="flex gap-3 mb-6">
              <Button
                onClick={handleAdd}
                disabled={!inStock}
                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold h-14 text-base"
              >
                {inStock ? 'Add to Cart' : 'Out of Stock'}
              </Button>
            </div>

            {/* Trust */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-lg">
                <Truck className="w-5 h-5 text-orange-500" />
                <div>
                  <div className="font-semibold text-slate-900">Free Delivery</div>
                  <div className="text-xs text-slate-500">In Nairobi</div>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-lg">
                <ShieldCheck className="w-5 h-5 text-orange-500" />
                <div>
                  <div className="font-semibold text-slate-900">Secure Pay</div>
                  <div className="text-xs text-slate-500">M-Pesa • Card</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ProductDetail;
