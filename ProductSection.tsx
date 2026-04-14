import React from 'react';
import { Link } from 'react-router-dom';
import ProductCard from './ProductCard';
import { ArrowRight } from 'lucide-react';

interface Props {
  title: string;
  subtitle?: string;
  products: any[];
  viewAllHref?: string;
  accent?: string;
}

const ProductSection: React.FC<Props> = ({ title, subtitle, products, viewAllHref, accent = 'text-orange-500' }) => {
  if (!products || products.length === 0) return null;

  return (
    <section className="py-14 bg-slate-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-end justify-between mb-8 gap-4 flex-wrap">
          <div>
            {subtitle && <div className={`font-bold text-sm tracking-widest uppercase mb-1 ${accent}`}>{subtitle}</div>}
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">{title}</h2>
          </div>
          {viewAllHref && (
            <Link to={viewAllHref} className="text-orange-600 hover:text-orange-700 font-semibold flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProductSection;
