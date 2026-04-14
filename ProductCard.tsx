import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '@/contexts/CartContext';
import { formatKES, isPerishable } from '@/lib/format';
import { ShoppingCart, Leaf, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ProductCardProps {
  product: any;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const perishable = isPerishable(product);
  const onSale = product.tags?.includes('deals');

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      product_id: product.id,
      name: product.name,
      sku: product.sku || product.handle,
      price: product.price,
      image: product.images?.[0],
      perishable,
      product_type: product.product_type,
    });
  };

  return (
    <Link
      to={`/products/${product.handle}`}
      className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
    >
      <div className="relative aspect-square bg-slate-50 overflow-hidden">
        {product.images?.[0] && (
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        )}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {perishable && (
            <span className="bg-green-500 text-white text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1">
              <Leaf className="w-3 h-3" /> Fresh
            </span>
          )}
          {onSale && (
            <span className="bg-orange-500 text-white text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1">
              <Zap className="w-3 h-3" /> Deal
            </span>
          )}
        </div>
      </div>
      <div className="p-4 flex flex-col flex-1">
        <div className="text-xs text-slate-500 mb-1">{product.product_type || 'Product'}</div>
        <h3 className="font-semibold text-slate-900 text-sm mb-2 line-clamp-2 flex-1">{product.name}</h3>
        <div className="flex items-center justify-between gap-2 mt-auto">
          <div className="font-bold text-slate-900">{formatKES(product.price)}</div>
          <Button
            size="sm"
            onClick={handleAdd}
            className="bg-orange-500 hover:bg-orange-600 text-white rounded-full h-9 w-9 p-0"
          >
            <ShoppingCart className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
