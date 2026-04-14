import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { supabase } from '@/lib/supabase';
import { formatKES } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import {
  User, Package, MapPin, LogOut, ShoppingBag, Repeat, Eye,
  Clock, CheckCircle2, Truck, Plus, Trash2, Pencil
} from 'lucide-react';

type Tab = 'orders' | 'addresses' | 'profile';

const AccountPage: React.FC = () => {
  const { user, customer, loading: authLoading, signOut, refreshCustomer, setAuthModalOpen } = useAuth();
  const { addToCart, setCartOpen } = useCart();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('orders');
  const [orders, setOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setAuthModalOpen(true);
      navigate('/');
    }
  }, [user, authLoading]);

  useEffect(() => {
    if (!customer?.id) return;
    const load = async () => {
      setLoadingOrders(true);
      const { data } = await supabase
        .from('ecom_orders')
        .select('*, items:ecom_order_items(*)')
        .eq('customer_id', customer.id)
        .order('created_at', { ascending: false });
      setOrders(data || []);
      setLoadingOrders(false);
    };
    load();
  }, [customer?.id]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-slate-500">Loading...</div>
        </main>
        <Footer />
      </div>
    );
  }

  const handleReorder = async (order: any) => {
    const items = order.items || [];
    if (items.length === 0) {
      toast({ title: 'No items to reorder' });
      return;
    }

    // Fetch fresh product data to ensure current prices/availability
    const productIds = items.map((i: any) => i.product_id).filter(Boolean);
    const { data: products } = await supabase
      .from('ecom_products')
      .select('*')
      .in('id', productIds)
      .eq('status', 'active');

    let added = 0;
    items.forEach((it: any) => {
      const product = products?.find((p) => p.id === it.product_id);
      if (!product) return;
      addToCart({
        product_id: product.id,
        variant_id: it.variant_id || undefined,
        name: product.name,
        variant_title: it.variant_title || undefined,
        sku: it.sku || product.sku || product.handle,
        price: product.price,
        image: product.images?.[0],
        product_type: product.product_type,
        perishable: ['Fresh Produce', 'Bakery', 'Dairy'].includes(product.product_type),
      }, it.quantity);
      added++;
    });

    toast({ title: 'Items added!', description: `${added} item${added !== 1 ? 's' : ''} added to your cart.` });
    setCartOpen(true);
  };

  const statusMeta: Record<string, { color: string; Icon: any; label: string }> = {
    pending: { color: 'bg-yellow-100 text-yellow-700', Icon: Clock, label: 'Pending' },
    paid: { color: 'bg-green-100 text-green-700', Icon: CheckCircle2, label: 'Paid' },
    shipped: { color: 'bg-blue-100 text-blue-700', Icon: Truck, label: 'Shipped' },
    delivered: { color: 'bg-emerald-100 text-emerald-700', Icon: CheckCircle2, label: 'Delivered' },
    cancelled: { color: 'bg-red-100 text-red-700', Icon: Clock, label: 'Cancelled' },
    refunded: { color: 'bg-slate-100 text-slate-700', Icon: Clock, label: 'Refunded' },
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <CartDrawer />
      <main className="flex-1 max-w-7xl mx-auto px-6 py-10 w-full">
        <div className="bg-gradient-to-r from-slate-900 to-slate-700 text-white rounded-2xl p-8 mb-8">
          <div className="flex items-center gap-4">
            <div className="bg-orange-500 w-16 h-16 rounded-full flex items-center justify-center font-extrabold text-2xl">
              {(customer?.name?.[0] || user.email[0]).toUpperCase()}
            </div>
            <div>
              <div className="text-sm text-slate-300">Welcome back,</div>
              <h1 className="text-2xl font-extrabold">{customer?.name || user.email}</h1>
              <div className="text-sm text-slate-300">{user.email}</div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-[240px_1fr] gap-6">
          {/* Sidebar */}
          <aside className="bg-white rounded-xl p-4 h-fit">
            <nav className="space-y-1">
              {[
                { id: 'orders', label: 'My Orders', Icon: Package },
                { id: 'addresses', label: 'Addresses', Icon: MapPin },
                { id: 'profile', label: 'Profile', Icon: User },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id as Tab)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
                    tab === t.id ? 'bg-orange-50 text-orange-600' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <t.Icon className="w-4 h-4" />
                  {t.label}
                </button>
              ))}
              <button
                onClick={async () => { await signOut(); navigate('/'); }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </nav>
          </aside>

          {/* Content */}
          <div className="space-y-4">
            {tab === 'orders' && (
              <OrdersTab
                orders={orders}
                loading={loadingOrders}
                statusMeta={statusMeta}
                onReorder={handleReorder}
              />
            )}
            {tab === 'addresses' && <AddressesTab customer={customer} onUpdate={refreshCustomer} />}
            {tab === 'profile' && <ProfileTab user={user} customer={customer} onUpdate={refreshCustomer} />}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

const OrdersTab: React.FC<any> = ({ orders, loading, statusMeta, onReorder }) => {
  if (loading) return <div className="bg-white rounded-xl p-12 text-center text-slate-500">Loading orders...</div>;

  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-xl p-12 text-center">
        <ShoppingBag className="w-12 h-12 mx-auto text-slate-300 mb-4" />
        <p className="text-slate-500 mb-4">You haven't placed any orders yet.</p>
        <Link to="/" className="inline-block bg-orange-500 hover:bg-orange-600 text-white font-bold px-6 py-2.5 rounded-lg">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <>
      {orders.map((order: any) => {
        const meta = statusMeta[order.status] || statusMeta.pending;
        return (
          <div key={order.id} className="bg-white rounded-xl p-5">
            <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
              <div>
                <div className="text-sm text-slate-500">Order ID</div>
                <div className="font-mono font-bold">#{order.id.slice(0, 8)}</div>
                <div className="text-xs text-slate-400 mt-1">
                  {new Date(order.created_at).toLocaleDateString('en-KE', { year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
              </div>
              <div className="text-right">
                <span className={`${meta.color} text-xs font-semibold px-3 py-1 rounded-full inline-flex items-center gap-1`}>
                  <meta.Icon className="w-3 h-3" /> {meta.label}
                </span>
                <div className="text-lg font-extrabold mt-2">{formatKES(order.total)}</div>
              </div>
            </div>

            <div className="space-y-2 mb-4 border-t pt-3">
              {(order.items || []).map((it: any) => (
                <div key={it.id} className="flex justify-between text-sm">
                  <span className="text-slate-700">{it.product_name} × {it.quantity}</span>
                  <span className="font-semibold text-slate-900">{formatKES(it.total)}</span>
                </div>
              ))}
            </div>

            <div className="flex gap-2 flex-wrap">
              <Button
                onClick={() => onReorder(order)}
                size="sm"
                className="bg-orange-500 hover:bg-orange-600 text-white"
              >
                <Repeat className="w-4 h-4 mr-1" /> Reorder
              </Button>
              <Link to={`/order-confirmation/${order.id}`}>
                <Button size="sm" variant="outline">
                  <Eye className="w-4 h-4 mr-1" /> View Details
                </Button>
              </Link>
            </div>
          </div>
        );
      })}
    </>
  );
};

const AddressesTab: React.FC<any> = ({ customer, onUpdate }) => {
  const addresses: any[] = Array.isArray(customer?.address) ? customer.address : (customer?.address ? [customer.address] : []);
  const [editing, setEditing] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<any>({
    label: '', name: '', phone: '', address: '', city: 'Nairobi', state: '', zip: '', country: 'Kenya'
  });

  const startEdit = (idx: number) => {
    setEditing(idx);
    setForm(addresses[idx]);
    setShowForm(true);
  };

  const startAdd = () => {
    setEditing(null);
    setForm({ label: 'Home', name: customer?.name || '', phone: customer?.phone || '', address: '', city: 'Nairobi', state: '', zip: '', country: 'Kenya' });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    let newList = [...addresses];
    if (editing !== null) {
      newList[editing] = form;
    } else {
      newList.push(form);
    }
    await supabase.from('ecom_customers').update({ address: newList }).eq('id', customer.id);
    toast({ title: 'Address saved' });
    setShowForm(false);
    onUpdate();
  };

  const handleDelete = async (idx: number) => {
    const newList = addresses.filter((_, i) => i !== idx);
    await supabase.from('ecom_customers').update({ address: newList }).eq('id', customer.id);
    toast({ title: 'Address removed' });
    onUpdate();
  };

  return (
    <div className="bg-white rounded-xl p-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-bold text-lg">Saved Addresses</h2>
        <Button onClick={startAdd} size="sm" className="bg-orange-500 hover:bg-orange-600">
          <Plus className="w-4 h-4 mr-1" /> Add Address
        </Button>
      </div>

      {addresses.length === 0 && !showForm && (
        <div className="text-center py-10 text-slate-500">
          <MapPin className="w-10 h-10 mx-auto text-slate-300 mb-3" />
          <p>No saved addresses yet.</p>
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        {addresses.map((addr: any, i: number) => (
          <div key={i} className="border border-slate-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="font-bold text-slate-900">{addr.label || 'Address'}</div>
              <div className="flex gap-1">
                <button onClick={() => startEdit(i)} className="p-1 hover:bg-slate-100 rounded text-slate-500">
                  <Pencil className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(i)} className="p-1 hover:bg-red-50 rounded text-red-500">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="text-sm text-slate-600">
              <div className="font-semibold text-slate-900">{addr.name}</div>
              <div>{addr.phone}</div>
              <div>{addr.address}</div>
              <div>{addr.city}{addr.state ? `, ${addr.state}` : ''} {addr.zip}</div>
              <div>{addr.country}</div>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="mt-6 border-t pt-6">
          <h3 className="font-bold mb-3">{editing !== null ? 'Edit' : 'New'} Address</h3>
          <div className="grid grid-cols-2 gap-3">
            <input className="col-span-2 border rounded-lg px-3 py-2.5" placeholder="Label (e.g. Home, Office)" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
            <input className="border rounded-lg px-3 py-2.5" required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className="border rounded-lg px-3 py-2.5" required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <input className="col-span-2 border rounded-lg px-3 py-2.5" required placeholder="Street Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            <input className="border rounded-lg px-3 py-2.5" required placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <input className="border rounded-lg px-3 py-2.5" placeholder="Estate / Area" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
            <input className="border rounded-lg px-3 py-2.5" placeholder="ZIP" value={form.zip} onChange={(e) => setForm({ ...form, zip: e.target.value })} />
            <input className="border rounded-lg px-3 py-2.5" placeholder="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
          </div>
          <div className="flex gap-2 mt-4">
            <Button type="submit" className="bg-orange-500 hover:bg-orange-600">Save</Button>
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </form>
      )}
    </div>
  );
};

const ProfileTab: React.FC<any> = ({ user, customer, onUpdate }) => {
  const [name, setName] = useState(customer?.name || '');
  const [phone, setPhone] = useState(customer?.phone || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(customer?.name || '');
    setPhone(customer?.phone || '');
  }, [customer]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await supabase.from('ecom_customers').update({ name, phone }).eq('id', customer.id);
    toast({ title: 'Profile updated' });
    onUpdate();
    setSaving(false);
  };

  return (
    <div className="bg-white rounded-xl p-6">
      <h2 className="font-bold text-lg mb-5">Profile Information</h2>
      <form onSubmit={handleSave} className="space-y-4 max-w-md">
        <div>
          <label className="text-sm font-semibold text-slate-700 mb-1 block">Email</label>
          <input value={user.email} disabled className="w-full border rounded-lg px-3 py-2.5 bg-slate-50 text-slate-500" />
        </div>
        <div>
          <label className="text-sm font-semibold text-slate-700 mb-1 block">Full Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="w-full border rounded-lg px-3 py-2.5" />
        </div>
        <div>
          <label className="text-sm font-semibold text-slate-700 mb-1 block">Phone</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full border rounded-lg px-3 py-2.5" />
        </div>
        <Button type="submit" disabled={saving} className="bg-orange-500 hover:bg-orange-600">
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </form>
    </div>
  );
};

export default AccountPage;
