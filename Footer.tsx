import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Mail, MapPin, Phone, ShieldCheck, Truck, CreditCard, Undo2 } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await fetch('https://famous.ai/api/crm/PROJECT_ID/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'footer-signup', tags: ['newsletter', 'footer'] }),
      });
    } catch {}
    toast({ title: 'Subscribed!', description: 'You\'ll be the first to hear about deals.' });
    setEmail('');
    setLoading(false);
  };

  return (
    <footer className="bg-slate-900 text-slate-300">
      {/* Benefits strip */}
      <div className="border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { Icon: Truck, title: 'Fast Delivery', desc: 'Same-day in Nairobi' },
            { Icon: ShieldCheck, title: 'Secure Checkout', desc: 'SSL-encrypted payments' },
            { Icon: CreditCard, title: 'Flexible Payment', desc: 'M-Pesa, Card or COD' },
            { Icon: Undo2, title: 'Easy Returns', desc: '7-day return policy' },
          ].map(({ Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3">
              <div className="bg-orange-500/20 text-orange-400 p-2 rounded-lg">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <div className="font-semibold text-white text-sm">{title}</div>
                <div className="text-xs text-slate-400">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <div className="bg-gradient-to-br from-orange-500 to-red-500 text-white font-extrabold h-10 w-10 rounded-lg flex items-center justify-center">OS</div>
            <div className="font-extrabold text-white text-xl">OneStop Supermarket</div>
          </div>
          <p className="text-sm leading-relaxed mb-4">
            Nairobi's one-stop online supermarket — groceries, electronics, fashion and more, delivered fast to your door.
          </p>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2"><MapPin className="w-4 h-4" /> Westlands, Nairobi, Kenya</div>
            <div className="flex items-center gap-2"><Phone className="w-4 h-4" /> 0700 123 456</div>
            <div className="flex items-center gap-2"><Mail className="w-4 h-4" /> hello@onestop.co.ke</div>
          </div>
          <div className="flex gap-3 mt-4">
            {[Facebook, Twitter, Instagram].map((Icon, i) => (
              <a key={i} href="#" className="bg-slate-800 hover:bg-orange-500 transition p-2 rounded-full">
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <div className="font-semibold text-white mb-4">Shop</div>
          <ul className="space-y-2 text-sm">
            <li><Link to="/collections/grocery" className="hover:text-orange-400">Grocery</Link></li>
            <li><Link to="/collections/electronics" className="hover:text-orange-400">Electronics</Link></li>
            <li><Link to="/collections/fashion" className="hover:text-orange-400">Fashion</Link></li>
            <li><Link to="/collections/office" className="hover:text-orange-400">Office</Link></li>
            <li><Link to="/collections/deals" className="hover:text-orange-400">Today's Deals</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold text-white mb-4">Help</div>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-orange-400">Delivery Info</a></li>
            <li><a href="#" className="hover:text-orange-400">Return Policy</a></li>
            <li><a href="#" className="hover:text-orange-400">FAQ</a></li>
            <li><a href="#" className="hover:text-orange-400">Contact Support</a></li>
            <li><Link to="/orders" className="hover:text-orange-400">Track Order</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold text-white mb-4">Newsletter</div>
          <p className="text-sm mb-3">Get weekly deals straight to your inbox.</p>
          <form onSubmit={handleSubscribe} className="flex flex-col gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email"
              required
              className="bg-slate-800 border border-slate-700 text-white px-3 py-2 rounded text-sm focus:outline-none focus:border-orange-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2 rounded text-sm transition"
            >
              {loading ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} OneStop Supermarket. All rights reserved. Pay with M-Pesa • Visa • Mastercard • Cash on Delivery
      </div>
    </footer>
  );
};

export default Footer;
