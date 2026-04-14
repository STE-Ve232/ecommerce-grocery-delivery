import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { supabase } from '@/lib/supabase';
import { formatKES } from '@/lib/format';
import { CheckCircle2, Package, Truck, Home } from 'lucide-react';

const OrderConfirmation: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      const { data: o } = await supabase.from('ecom_orders').select('*').eq('id', id).single();
      setOrder(o);
      const { data: it } = await supabase.from('ecom_order_items').select('*').eq('order_id', id);
      setItems(it || []);
    };
    load();
  }, [id]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 max-w-3xl mx-auto px-6 py-12 w-full">
        <div className="bg-white rounded-2xl p-8 text-center mb-6">
          <div className="bg-green-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Order Confirmed!</h1>
          <p className="text-slate-600">Thank you for shopping with OneStop Supermarket.</p>
          {order && <div className="mt-3 text-sm text-slate-500">Order ID: <span className="font-mono font-semibold">#{order.id.slice(0, 8)}</span></div>}
        </div>

        {order && (
          <div className="bg-white rounded-2xl p-6 mb-6">
            <h2 className="font-bold text-lg mb-4">Order Summary</h2>
            <div className="space-y-3 mb-4">
              {items.map((i) => (
                <div key={i.id} className="flex justify-between text-sm">
                  <span>{i.product_name} × {i.quantity}</span>
                  <span className="font-semibold">{formatKES(i.total)}</span>
                </div>
              ))}
            </div>
            <div className="border-t pt-3 space-y-2 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatKES(order.subtotal)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{order.shipping === 0 ? 'FREE' : formatKES(order.shipping)}</span></div>
              <div className="flex justify-between"><span>Tax</span><span>{formatKES(order.tax)}</span></div>
              <div className="flex justify-between font-bold text-lg border-t pt-2"><span>Total</span><span>{formatKES(order.total)}</span></div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl p-6 mb-6">
          <h2 className="font-bold text-lg mb-4">What's Next?</h2>
          <div className="grid grid-cols-3 gap-4 text-center text-sm">
            {[
              { Icon: Package, t: 'Processing', d: 'We\'re packing your order' },
              { Icon: Truck, t: 'On The Way', d: 'Dispatch within 2 hours' },
              { Icon: Home, t: 'Delivered', d: 'Straight to your door' },
            ].map((s) => (
              <div key={s.t}>
                <div className="bg-orange-100 text-orange-600 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2">
                  <s.Icon className="w-6 h-6" />
                </div>
                <div className="font-semibold">{s.t}</div>
                <div className="text-xs text-slate-500">{s.d}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center">
          <Link to="/" className="inline-block bg-orange-500 hover:bg-orange-600 text-white font-bold px-8 py-3 rounded-lg">
            Continue Shopping
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default OrderConfirmation;
