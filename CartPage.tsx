import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import { useCart } from '@/contexts/CartContext';
import { formatKES } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Minus, Plus, Trash2, ShoppingBag, Leaf, Truck } from 'lucide-react';

const CartPage: React.FC = () => {
  const { cart, updateQuantity, removeFromCart, cartTotal } = useCart();
  const navigate = useNavigate();

  const perishables = cart.filter((i) => i.perishable);
  const standard = cart.filter((i) => !i.perishable);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <CartDrawer />
      <main className="flex-1 max-w-7xl mx-auto px-6 py-10 w-full">
        <h1 className="text-3xl font-extrabold mb-6 text-slate-900">Your Cart</h1>

        {cart.length === 0 ? (
          <div className="bg-white rounded-xl p-16 text-center">
            <ShoppingBag className="w-16 h-16 mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500 mb-6">Your cart is empty</p>
            <Link to="/" className="inline-block bg-orange-500 hover:bg-orange-600 text-white font-bold px-6 py-3 rounded-lg">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_380px] gap-8">
            <div className="space-y-6">
              {perishables.length > 0 && (
                <div className="bg-white rounded-xl p-6">
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b">
                    <Leaf className="w-5 h-5 text-green-600" />
                    <h2 className="font-bold text-lg">Fresh & Perishables</h2>
                    <span className="text-xs bg-green-100 text-green-700 font-semibold px-2 py-1 rounded-full">Same-day delivery</span>
                  </div>
                  {perishables.map((item) => (
                    <CartLine key={item.product_id + (item.variant_id || '')} item={item} updateQuantity={updateQuantity} removeFromCart={removeFromCart} />
                  ))}
                </div>
              )}
              {standard.length > 0 && (
                <div className="bg-white rounded-xl p-6">
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b">
                    <Truck className="w-5 h-5 text-blue-600" />
                    <h2 className="font-bold text-lg">Standard Items</h2>
                    <span className="text-xs bg-blue-100 text-blue-700 font-semibold px-2 py-1 rounded-full">2-3 business days</span>
                  </div>
                  {standard.map((item) => (
                    <CartLine key={item.product_id + (item.variant_id || '')} item={item} updateQuantity={updateQuantity} removeFromCart={removeFromCart} />
                  ))}
                </div>
              )}
            </div>

            <aside className="bg-white rounded-xl p-6 h-fit sticky top-36">
              <h2 className="font-bold text-lg mb-4">Order Summary</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span>Subtotal</span><span className="font-semibold">{formatKES(cartTotal)}</span></div>
                <div className="flex justify-between text-green-700"><span>Shipping</span><span className="font-semibold">FREE</span></div>
                <div className="flex justify-between"><span>Tax</span><span className="font-semibold text-slate-500">at checkout</span></div>
                <div className="border-t pt-3 mt-3 flex justify-between text-lg font-bold">
                  <span>Total</span><span>{formatKES(cartTotal)}</span>
                </div>
              </div>
              <Button
                onClick={() => navigate('/checkout')}
                className="w-full mt-5 bg-orange-500 hover:bg-orange-600 text-white font-bold h-12"
              >
                Proceed to Checkout
              </Button>
              <Link to="/" className="block text-center mt-3 text-sm text-slate-600 hover:text-slate-900">
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

const CartLine: React.FC<any> = ({ item, updateQuantity, removeFromCart }) => (
  <div className="flex gap-4 py-4 border-b last:border-0">
    {item.image && <img src={item.image} alt={item.name} className="w-24 h-24 object-cover rounded-lg bg-slate-50" />}
    <div className="flex-1">
      <div className="font-semibold text-slate-900">{item.name}</div>
      <div className="text-sm text-slate-500">SKU: {item.sku}</div>
      <div className="text-orange-600 font-bold mt-1">{formatKES(item.price)}</div>
      <div className="flex items-center gap-3 mt-3">
        <div className="flex items-center border border-slate-200 rounded-lg">
          <button onClick={() => updateQuantity(item.product_id, item.quantity - 1, item.variant_id)} className="px-2 py-1 hover:bg-slate-50">
            <Minus className="w-3 h-3" />
          </button>
          <span className="px-3 font-semibold text-sm">{item.quantity}</span>
          <button onClick={() => updateQuantity(item.product_id, item.quantity + 1, item.variant_id)} className="px-2 py-1 hover:bg-slate-50">
            <Plus className="w-3 h-3" />
          </button>
        </div>
        <button onClick={() => removeFromCart(item.product_id, item.variant_id)} className="text-slate-400 hover:text-red-500 flex items-center gap-1 text-sm">
          <Trash2 className="w-4 h-4" /> Remove
        </button>
      </div>
    </div>
    <div className="font-bold text-slate-900">{formatKES(item.price * item.quantity)}</div>
  </div>
);

export default CartPage;
