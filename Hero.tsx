import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Truck, ShieldCheck, Clock } from 'lucide-react';

const slides = [
  {
    title: 'Fresh Groceries, Delivered Same Day',
    subtitle: 'Farm-fresh produce from Kenyan growers — on your table in hours.',
    cta: 'Shop Grocery',
    href: '/collections/grocery',
    bg: 'https://d64gsuwffb70l.cloudfront.net/69de2f8014ff62f9971be8b8_1776168990555_588f02ef.jpg',
    accent: 'from-green-600/90 to-emerald-700/60',
  },
  {
    title: 'Latest Electronics at Smart Prices',
    subtitle: 'Phones, laptops, TVs and accessories — all with warranty.',
    cta: 'Shop Electronics',
    href: '/collections/electronics',
    bg: 'https://d64gsuwffb70l.cloudfront.net/69de2f8014ff62f9971be8b8_1776169011809_6d4094df.jpg',
    accent: 'from-blue-700/90 to-indigo-800/60',
  },
  {
    title: 'Fashion That Fits Your Life',
    subtitle: 'Trendy styles for everyday wear — curated for Nairobi.',
    cta: 'Shop Fashion',
    href: '/collections/fashion',
    bg: 'https://d64gsuwffb70l.cloudfront.net/69de2f8014ff62f9971be8b8_1776169029048_aa7fb5d7.jpg',
    accent: 'from-orange-500/90 to-rose-600/60',
  },
];

const Hero: React.FC = () => {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, []);

  const prev = () => setIdx((i) => (i - 1 + slides.length) % slides.length);
  const next = () => setIdx((i) => (i + 1) % slides.length);

  const s = slides[idx];

  return (
    <section className="relative">
      <div className="relative h-[420px] md:h-[520px] overflow-hidden">
        <img src={s.bg} alt={s.title} className="absolute inset-0 w-full h-full object-cover" />
        <div className={`absolute inset-0 bg-gradient-to-r ${s.accent}`} />
        <div className="relative max-w-7xl mx-auto px-6 h-full flex flex-col justify-center text-white">
          <div className="max-w-xl">
            <div className="text-xs font-bold tracking-widest uppercase mb-4 opacity-90">
              One Stop Shopping • Nairobi
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-4">{s.title}</h1>
            <p className="text-lg md:text-xl opacity-90 mb-8">{s.subtitle}</p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-base h-12 px-8">
                <Link to={s.href}>{s.cta}</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-white/10 border-white text-white hover:bg-white hover:text-slate-900 font-bold text-base h-12 px-8 backdrop-blur">
                <Link to="/collections/deals">Today's Deals</Link>
              </Button>
            </div>
          </div>
        </div>

        <button
          onClick={prev}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 backdrop-blur text-white rounded-full p-2"
          aria-label="Previous"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={next}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 backdrop-blur text-white rounded-full p-2"
          aria-label="Next"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              className={`h-2 rounded-full transition-all ${i === idx ? 'w-8 bg-white' : 'w-2 bg-white/50'}`}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Trust bar */}
      <div className="bg-slate-900 text-white py-4">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="flex items-center gap-3 justify-center md:justify-start">
            <Truck className="w-5 h-5 text-orange-400" />
            <span><b>Same-day delivery</b> on fresh groceries in Nairobi</span>
          </div>
          <div className="flex items-center gap-3 justify-center">
            <ShieldCheck className="w-5 h-5 text-orange-400" />
            <span><b>Secure checkout</b> with M-Pesa, card or cash</span>
          </div>
          <div className="flex items-center gap-3 justify-center md:justify-end">
            <Clock className="w-5 h-5 text-orange-400" />
            <span><b>Track & reorder</b> — live order status 24/7</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
