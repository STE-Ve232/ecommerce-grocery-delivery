import React from 'react';
import { Link } from 'react-router-dom';
import {
  Apple, Smartphone, Shirt, Briefcase, BookOpen, Sparkles,
  Home, Blocks, Gamepad2, Library, Dog, Car,
} from 'lucide-react';


const categories = [
  { handle: 'grocery', name: 'Grocery', icon: Apple, color: 'bg-green-100 text-green-700', border: 'hover:border-green-400' },
  { handle: 'electronics', name: 'Electronics', icon: Smartphone, color: 'bg-blue-100 text-blue-700', border: 'hover:border-blue-400' },
  { handle: 'fashion', name: 'Fashion', icon: Shirt, color: 'bg-orange-100 text-orange-700', border: 'hover:border-orange-400' },
  { handle: 'office', name: 'Office', icon: Briefcase, color: 'bg-slate-100 text-slate-700', border: 'hover:border-slate-400' },
  { handle: 'learning', name: 'Learning', icon: BookOpen, color: 'bg-purple-100 text-purple-700', border: 'hover:border-purple-400' },
  { handle: 'personal-care', name: 'Personal Care', icon: Sparkles, color: 'bg-pink-100 text-pink-700', border: 'hover:border-pink-400' },
  { handle: 'household', name: 'Household', icon: Home, color: 'bg-teal-100 text-teal-700', border: 'hover:border-teal-400' },
  { handle: 'appliances', name: 'Appliances', icon: Blocks, color: 'bg-amber-100 text-amber-700', border: 'hover:border-amber-400' },

  { handle: 'toys', name: 'Toys & Games', icon: Gamepad2, color: 'bg-red-100 text-red-700', border: 'hover:border-red-400' },
  { handle: 'books', name: 'Books', icon: Library, color: 'bg-indigo-100 text-indigo-700', border: 'hover:border-indigo-400' },
  { handle: 'pets', name: 'Pet Supplies', icon: Dog, color: 'bg-yellow-100 text-yellow-700', border: 'hover:border-yellow-400' },
  { handle: 'auto', name: 'Auto', icon: Car, color: 'bg-gray-100 text-gray-700', border: 'hover:border-gray-400' },
];

const CategoryGrid: React.FC = () => {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-10">
          <div className="text-orange-500 font-bold text-sm tracking-widest uppercase mb-2">Shop By Department</div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900">Everything You Need, In One Place</h2>
          <p className="text-slate-600 mt-3 max-w-2xl mx-auto">From fresh produce to the latest electronics — twelve departments, one cart, one checkout.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {categories.map((c) => {
            const Icon = c.icon;
            return (
              <Link
                key={c.handle}
                to={`/collections/${c.handle}`}
                className={`group bg-white rounded-2xl border-2 border-slate-200 ${c.border} p-6 text-center transition-all duration-300 hover:shadow-lg hover:-translate-y-1`}
              >
                <div className={`${c.color} w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-7 h-7" />
                </div>
                <div className="font-semibold text-slate-900">{c.name}</div>
                <div className="text-xs text-slate-500 mt-1 group-hover:text-orange-500 transition-colors">Shop Now →</div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CategoryGrid;
