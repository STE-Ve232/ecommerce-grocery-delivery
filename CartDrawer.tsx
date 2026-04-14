import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/contexts/CartContext';
import { X, Plus, Minus, Trash2, ShoppingBag, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatKES } from '@/lib/format';

const CartDrawer: React.FC = () => {
  const { cart, cartOpen, setCartOpen, updateQuantity, removeFromCart, cartTotal } = useCart();
  const navigate = useNavigate();

  if (!cartOpen) return null;

  const perishables = cart.filter((i) => i.perishable);
  const standard = cart.filter((i) => !i.perishable);

  const renderGroup = (items: typeof cart, title: string, tag?: string) => {
    if (items.length === 0) return null;
    return (
      <div className="mb-6">
        <div className="flex items-center gap-2 px-6 mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">{title}</h3>
          {tag === 'fresh' && (
            <span className="bg-green-100 text-green-700 text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
              <Leaf className="w-3 h-3" /> Same-day
            </span>
          )}
          {tag === 'standard' && (
            <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-0.5 rounded-full">
              2-3 days
            </span>
          )}
        </div>
        <div className="space-y-3 px-6">
          {items.map((item) => (
            <div key={item.product_id + (item.variant_id || '')} className="flex gap-3 bg-slate-50 rounded-lg p-3">
              {item.image && <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded" />}
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm text-slate-900 line-clamp-2">{item.name}</div>
                <div className="text-orange-600 font-bold text-sm">{formatKES(item.price)}</div>
                <div className="flex items-center gap-2 mt-2">
                  <button
                    onClick={() => updateQuantity(item.product_id, item.quantity - 1, item.variant_id)}
                    className="bg-white border border-slate-200 rounded w-6 h-6 flex items-center justify-center hover:bg-slate-100"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-sm font-semibold w-6 text-center">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.product_id, item.quantity + 1, item.variant_id)}
                    className="bg-white border border-slate-200 rounded w-6 h-6 flex items-center justify-center hover:bg-slate-100"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => removeFromCart(item.product_id, item.variant_id)}
                    className="ml-auto text-slate-400 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      <div className="absolute inset-0 bg-black/50" onClick={() => setCartOpen(false)} />
      <div className="relative bg-white w-full max-w-md h-full flex flex-col shadow-2xl animate-in slide-in-from-right">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="font-bold text-lg flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" /> Your Cart
          </h2>
          <button onClick={() => setCartOpen(false)} className="p-1 hover:bg-slate-100 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          {cart.length === 0 ? (
            <div className="text-center py-16 px-6">
              <ShoppingBag className="w-12 h-12 mx-auto text-slate-300 mb-4" />
              <p className="text-slate-500 mb-4">Your cart is empty</p>
              <Button onClick={() => setCartOpen(false)} className="bg-orange-500 hover:bg-orange-600">
                Continue Shopping
              </Button>
            </div>
          ) : (
            <>
              {renderGroup(perishables, 'Fresh & Perishables', 'fresh')}
              {renderGroup(standard, 'Standard Items', 'standard')}
            </>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t px-6 py-4 space-y-3">
            <div className="flex justify-between text-sm text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold">{formatKES(cartTotal)}</span>
            </div>
            <div className="flex justify-between text-sm text-green-700">
              <span>Shipping</span>
              <span className="font-semibold">FREE</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-slate-900">
              <span>Total</span>
              <span>{formatKES(cartTotal)}</span>
            </div>
            <Button
              onClick={() => { setCartOpen(false); navigate('/checkout'); }}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold h-12"
            >
              Checkout
            </Button>
            <button
              onClick={() => { setCartOpen(false); navigate('/cart'); }}
              className="w-full text-center text-sm text-slate-600 hover:text-slate-900"
            >
              View full cart
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
