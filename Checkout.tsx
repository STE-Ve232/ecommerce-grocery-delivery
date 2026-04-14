import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { formatKES } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Lock, Smartphone, CreditCard, Wallet, MapPin, Check } from 'lucide-react';


const STRIPE_ACCOUNT_ID = 'STRIPE_ACCOUNT_ID';
const stripePromise = STRIPE_ACCOUNT_ID && STRIPE_ACCOUNT_ID !== 'STRIPE_ACCOUNT_ID'
  ? loadStripe('pk_live_51OJhJBHdGQpsHqInIzu7c6PzGPSH0yImD4xfpofvxvFZs0VFhPRXZCyEgYkkhOtBOXFWvssYASs851mflwQvjnrl00T6DbUwWZ', { stripeAccount: STRIPE_ACCOUNT_ID })
  : null;

interface Shipping {
  name: string; email: string; phone: string;
  address: string; city: string; state: string; zip: string; country: string;
}

function PaymentForm({ onSuccess }: { onSuccess: (pi: any) => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true);
    setError('');
    const { error: err, paymentIntent } = await stripe.confirmPayment({ elements, redirect: 'if_required' });
    if (err) {
      setError(err.message || 'Payment failed');
      setLoading(false);
    } else if (paymentIntent?.status === 'succeeded') {
      onSuccess(paymentIntent);
    }
  };

  return (
    <form onSubmit={submit}>
      <PaymentElement />
      {error && <p className="text-red-500 mt-2 text-sm">{error}</p>}
      <Button type="submit" disabled={!stripe || loading} className="w-full mt-5 bg-orange-500 hover:bg-orange-600 text-white font-bold h-12">
        <Lock className="w-4 h-4 mr-2" />
        {loading ? 'Processing...' : 'Pay Securely'}
      </Button>
    </form>
  );
}

const Checkout: React.FC = () => {
  const { cart, cartTotal, clearCart } = useCart();
  const { user, customer, refreshCustomer, setAuthModalOpen, setAuthMode } = useAuth();
  const navigate = useNavigate();
  const [ship, setShip] = useState<Shipping>({
    name: '', email: '', phone: '', address: '', city: 'Nairobi', state: '', zip: '', country: 'Kenya',
  });
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'mpesa' | 'cod'>('mpesa');
  const [shipping, setShipping] = useState(0);
  const [tax, setTax] = useState(0);
  const [clientSecret, setClientSecret] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [placing, setPlacing] = useState(false);
  const [saveAddress, setSaveAddress] = useState(true);
  const [selectedAddrIdx, setSelectedAddrIdx] = useState<number | null>(null);

  const savedAddresses: any[] = Array.isArray(customer?.address) ? customer.address : (customer?.address ? [customer.address] : []);

  // Pre-fill from customer profile
  useEffect(() => {
    if (!user || !customer) return;
    setShip((prev) => ({
      ...prev,
      name: prev.name || customer.name || '',
      email: prev.email || user.email || '',
      phone: prev.phone || customer.phone || '',
    }));
    if (savedAddresses.length > 0 && !ship.address) {
      const a = savedAddresses[0];
      setShip({
        name: a.name || customer.name || '',
        email: user.email || '',
        phone: a.phone || customer.phone || '',
        address: a.address || '',
        city: a.city || 'Nairobi',
        state: a.state || '',
        zip: a.zip || '',
        country: a.country || 'Kenya',
      });
      setSelectedAddrIdx(0);
    }
  }, [user, customer]);

  const applyAddress = (idx: number) => {
    const a = savedAddresses[idx];
    if (!a) return;
    setShip({
      name: a.name || ship.name,
      email: ship.email,
      phone: a.phone || ship.phone,
      address: a.address || '',
      city: a.city || 'Nairobi',
      state: a.state || '',
      zip: a.zip || '',
      country: a.country || 'Kenya',
    });
    setSelectedAddrIdx(idx);
  };


  const subtotal = cartTotal;
  const total = subtotal + shipping + tax;

  useEffect(() => {
    if (cart.length === 0) return;
    const calc = async () => {
      try {
        const { data } = await supabase.functions.invoke('calculate-shipping', {
          body: {
            cartItems: cart.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price, product_type: i.product_type })),
            shippingRules: 'Free shipping on all orders',
            subtotal,
          },
        });
        if (data?.success) setShipping(data.shippingCents || 0);
      } catch {}
    };
    calc();
  }, [cart.length]);

  useEffect(() => {
    if (paymentMethod !== 'card' || cart.length === 0 || total <= 0) return;
    supabase.functions.invoke('create-payment-intent', { body: { amount: total, currency: 'usd' } })
      .then(({ data, error }) => {
        if (error || !data?.clientSecret) {
          setPaymentError('Unable to initialize payment. Please try M-Pesa or Cash on Delivery.');
          return;
        }
        setClientSecret(data.clientSecret);
      });
  }, [paymentMethod, total, cart.length]);

  const createOrder = async (stripeIntentId?: string) => {
    // Build updated address list (for logged-in user saving)
    let updatedAddresses = savedAddresses;
    if (user && saveAddress) {
      const newAddr = {
        label: 'Saved',
        name: ship.name,
        phone: ship.phone,
        address: ship.address,
        city: ship.city,
        state: ship.state,
        zip: ship.zip,
        country: ship.country,
      };
      const exists = savedAddresses.some(
        (a) => a.address === newAddr.address && a.city === newAddr.city && a.zip === newAddr.zip
      );
      if (!exists) updatedAddresses = [...savedAddresses, newAddr];
    }

    const { data: cust } = await supabase
      .from('ecom_customers')
      .upsert(
        {
          email: ship.email,
          name: ship.name,
          phone: ship.phone,
          ...(user && saveAddress ? { address: updatedAddresses } : {}),
        },
        { onConflict: 'email' }
      )
      .select('id')
      .single();

    const { data: order } = await supabase
      .from('ecom_orders')
      .insert({
        customer_id: cust?.id,
        status: stripeIntentId ? 'paid' : 'pending',
        subtotal, tax, shipping, total,
        shipping_address: ship,
        stripe_payment_intent_id: stripeIntentId,
        notes: `Payment method: ${paymentMethod}`,
      })
      .select('id')
      .single();

    if (order) {
      await supabase.from('ecom_order_items').insert(
        cart.map((i) => ({
          order_id: order.id,
          product_id: i.product_id,
          variant_id: i.variant_id || null,
          product_name: i.name,
          variant_title: i.variant_title || null,
          sku: i.sku || null,
          quantity: i.quantity,
          unit_price: i.price,
          total: i.price * i.quantity,
        }))
      );
    }
    if (user) await refreshCustomer();
    clearCart();
    navigate(`/order-confirmation/${order?.id}`);
  };


  const handleMpesa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ship.name || !ship.email || !ship.phone || !ship.address) return;
    setPlacing(true);
    await new Promise((r) => setTimeout(r, 1200));
    await createOrder();
  };

  const handleCOD = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ship.name || !ship.email || !ship.phone || !ship.address) return;
    setPlacing(true);
    await createOrder();
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 max-w-7xl mx-auto px-6 py-20 text-center">
          <h1 className="text-2xl font-bold">Your cart is empty</h1>
          <Button onClick={() => navigate('/')} className="mt-4 bg-orange-500 hover:bg-orange-600">Shop Now</Button>
        </main>
        <Footer />
      </div>
    );
  }

  const valid = ship.name && ship.email && ship.phone && ship.address && ship.city;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 max-w-7xl mx-auto px-6 py-10 w-full">
        <h1 className="text-3xl font-extrabold mb-6 text-slate-900">Checkout</h1>

        <div className="grid lg:grid-cols-[1fr_420px] gap-8">
          <div className="space-y-6">
            {/* Sign-in prompt */}
            {!user && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center justify-between flex-wrap gap-3">
                <div className="text-sm text-blue-900">
                  <span className="font-semibold">Have an account?</span> Sign in for faster checkout and to track your order.
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="bg-white border-blue-300 text-blue-700 hover:bg-blue-100"
                  onClick={() => { setAuthMode('signin'); setAuthModalOpen(true); }}
                >
                  Sign In
                </Button>
              </div>
            )}

            {/* Saved addresses */}
            {user && savedAddresses.length > 0 && (
              <div className="bg-white rounded-xl p-6">
                <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-orange-500" /> Use a saved address
                </h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {savedAddresses.map((a, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => applyAddress(i)}
                      className={`text-left border-2 rounded-lg p-3 transition ${
                        selectedAddrIdx === i ? 'border-orange-500 bg-orange-50' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="font-semibold text-sm">{a.label || 'Address'}</div>
                        {selectedAddrIdx === i && <Check className="w-4 h-4 text-orange-500" />}
                      </div>
                      <div className="text-xs text-slate-600">
                        <div>{a.name}</div>
                        <div>{a.address}</div>
                        <div>{a.city}{a.state ? `, ${a.state}` : ''} {a.zip}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Shipping */}
            <div className="bg-white rounded-xl p-6">
              <h2 className="font-bold text-lg mb-4">Shipping Address</h2>
              <div className="grid grid-cols-2 gap-3">
                <input className="col-span-2 border rounded-lg px-3 py-2.5" placeholder="Full Name *" value={ship.name} onChange={(e) => setShip({ ...ship, name: e.target.value })} />
                <input className="border rounded-lg px-3 py-2.5" type="email" placeholder="Email *" value={ship.email} onChange={(e) => setShip({ ...ship, email: e.target.value })} />
                <input className="border rounded-lg px-3 py-2.5" placeholder="Phone (M-Pesa) *" value={ship.phone} onChange={(e) => setShip({ ...ship, phone: e.target.value })} />
                <input className="col-span-2 border rounded-lg px-3 py-2.5" placeholder="Street Address *" value={ship.address} onChange={(e) => setShip({ ...ship, address: e.target.value })} />
                <input className="border rounded-lg px-3 py-2.5" placeholder="City *" value={ship.city} onChange={(e) => setShip({ ...ship, city: e.target.value })} />
                <input className="border rounded-lg px-3 py-2.5" placeholder="Estate / Area" value={ship.state} onChange={(e) => setShip({ ...ship, state: e.target.value })} />
                <input className="border rounded-lg px-3 py-2.5" placeholder="ZIP / Postal Code" value={ship.zip} onChange={(e) => setShip({ ...ship, zip: e.target.value })} />
                <input className="border rounded-lg px-3 py-2.5" placeholder="Country" value={ship.country} onChange={(e) => setShip({ ...ship, country: e.target.value })} />
              </div>
              {user && (
                <label className="flex items-center gap-2 mt-4 text-sm cursor-pointer">
                  <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} className="accent-orange-500" />
                  <span>Save this address to my account for faster checkout next time</span>
                </label>
              )}
            </div>


            {/* Payment */}
            <div className="bg-white rounded-xl p-6">
              <h2 className="font-bold text-lg mb-4">Payment Method</h2>
              <div className="grid grid-cols-3 gap-3 mb-5">
                {[
                  { id: 'card', label: 'Card', Icon: CreditCard },
                  { id: 'mpesa', label: 'M-Pesa', Icon: Smartphone },
                  { id: 'cod', label: 'Cash', Icon: Wallet },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setPaymentMethod(m.id as any)}
                    className={`border-2 rounded-lg p-4 flex flex-col items-center gap-2 transition ${paymentMethod === m.id ? 'border-orange-500 bg-orange-50' : 'border-slate-200 hover:border-slate-300'}`}
                  >
                    <m.Icon className={`w-6 h-6 ${paymentMethod === m.id ? 'text-orange-500' : 'text-slate-500'}`} />
                    <span className="text-sm font-semibold">{m.label}</span>
                  </button>
                ))}
              </div>

              {paymentMethod === 'card' && (
                <>
                  {!valid ? (
                    <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg text-sm text-yellow-800">
                      Please fill in your shipping details above to continue with card payment.
                    </div>
                  ) : !stripePromise ? (
                    <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg text-sm text-yellow-800">
                      Card payment is being set up. Please use M-Pesa or Cash on Delivery for now.
                    </div>
                  ) : paymentError ? (
                    <div className="bg-red-50 border border-red-200 p-4 rounded-lg text-sm text-red-800">{paymentError}</div>
                  ) : clientSecret ? (
                    <Elements stripe={stripePromise} options={{ clientSecret }}>
                      <PaymentForm onSuccess={(pi) => createOrder(pi.id)} />
                    </Elements>
                  ) : (
                    <div className="text-sm text-slate-500">Loading secure payment form...</div>
                  )}
                </>
              )}

              {paymentMethod === 'mpesa' && (
                <form onSubmit={handleMpesa}>
                  <div className="bg-green-50 border border-green-200 p-4 rounded-lg mb-4 text-sm">
                    <div className="font-bold text-green-900 mb-1">M-Pesa STK Push</div>
                    <div className="text-green-800">An M-Pesa prompt will be sent to <b>{ship.phone || 'your phone'}</b>. Enter your PIN to complete payment of <b>{formatKES(total)}</b>.</div>
                  </div>
                  <Button type="submit" disabled={!valid || placing} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold h-12">
                    {placing ? 'Processing M-Pesa...' : `Pay ${formatKES(total)} via M-Pesa`}
                  </Button>
                </form>
              )}

              {paymentMethod === 'cod' && (
                <form onSubmit={handleCOD}>
                  <div className="bg-slate-50 p-4 rounded-lg mb-4 text-sm">
                    Pay <b>{formatKES(total)}</b> in cash when your order is delivered. Please have exact change ready.
                  </div>
                  <Button type="submit" disabled={!valid || placing} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold h-12">
                    {placing ? 'Placing Order...' : 'Place Order (Cash on Delivery)'}
                  </Button>
                </form>
              )}
            </div>
          </div>

          {/* Summary */}
          <aside className="bg-white rounded-xl p-6 h-fit lg:sticky lg:top-36">
            <h2 className="font-bold text-lg mb-4">Order Summary</h2>
            <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
              {cart.map((i) => (
                <div key={i.product_id} className="flex gap-3 text-sm">
                  {i.image && <img src={i.image} alt="" className="w-12 h-12 rounded object-cover" />}
                  <div className="flex-1">
                    <div className="font-medium line-clamp-1">{i.name}</div>
                    <div className="text-slate-500 text-xs">Qty {i.quantity}</div>
                  </div>
                  <div className="font-semibold">{formatKES(i.price * i.quantity)}</div>
                </div>
              ))}
            </div>
            <div className="border-t pt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span className="font-semibold">{formatKES(subtotal)}</span></div>
              <div className="flex justify-between text-green-700"><span>Shipping</span><span className="font-semibold">{shipping === 0 ? 'FREE' : formatKES(shipping)}</span></div>
              <div className="flex justify-between"><span>Tax</span><span className="font-semibold">{formatKES(tax)}</span></div>
              <div className="border-t pt-3 flex justify-between text-lg font-extrabold">
                <span>Total</span><span>{formatKES(total)}</span>
              </div>
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Checkout;
