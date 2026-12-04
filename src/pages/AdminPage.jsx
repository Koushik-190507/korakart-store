import { useState } from 'react';
import { Minus, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { CATEGORIES } from '../data/products';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/formatters';
import ImageWithFallback from '../components/ImageWithFallback';

const EMPTY_FORM = {
  title: '',
  subtitle: '',
  category: 'Audio & Tech',
  price: '',
  originalPrice: '',
  stock: '12',
  image:
    'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=80',
  color: 'Matte Black',
  size: 'Standard',
  description: '',
};

export default function AdminPage({ onOpenDetail }) {
  const {
    products,
    allOrders,
    addProduct,
    updateProductStock,
    deleteProduct,
    resetDemoCatalog,
  } = useStore();

  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
  const totalUnits = products.reduce((sum, p) => sum + p.stock, 0);

  const handleCreateProduct = (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.title.trim()) {
      setFormError('Product title is required.');
      return;
    }
    const price = Number(form.price);
    if (!price || price <= 0) {
      setFormError('Enter a valid selling price in INR.');
      return;
    }
    const stock = Number(form.stock);
    if (Number.isNaN(stock) || stock < 0) {
      setFormError('Enter a valid non-negative stock quantity.');
      return;
    }

    addProduct(form);
    setForm(EMPTY_FORM);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C2593F]">
            Operations Console
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18181B]">
            Store Manager
          </h1>
          <p className="text-sm text-zinc-600 mt-1">
            Add new SKUs, adjust live inventory counts, or remove items. Changes
            sync immediately with the storefront.
          </p>
        </div>

        <button
          type="button"
          onClick={resetDemoCatalog}
          className="inline-flex items-center gap-2 px-3.5 h-9 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-xs font-medium text-zinc-700 cursor-pointer self-start"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Default Catalogue</span>
        </button>
      </div>

      {/* Store KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active SKUs', value: products.length },
          { label: 'Units in Warehouse', value: totalUnits },
          { label: 'Low Stock Alerts (≤5)', value: lowStockCount },
          { label: 'Total Recorded Orders', value: allOrders.length },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white border border-zinc-200 rounded-lg p-4"
          >
            <p className="text-xs text-zinc-500">{stat.label}</p>
            <p className="font-display text-2xl font-bold text-[#18181B] mt-1">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Add Product Form */}
        <form
          onSubmit={handleCreateProduct}
          className="lg:col-span-4 bg-white border border-zinc-200 rounded-xl p-5 space-y-4"
        >
          <h2 className="font-display font-semibold text-base text-[#18181B] border-b border-zinc-100 pb-3">
            Add New Product
          </h2>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Product Title *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Brass Fountain Pen"
              className="w-full h-9 px-3 text-sm bg-[#FAF9F6] border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Short Subtitle
            </label>
            <input
              type="text"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              placeholder="Machined solid brass · Fine nib"
              className="w-full h-9 px-3 text-sm bg-[#FAF9F6] border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full h-9 px-2.5 text-sm bg-[#FAF9F6] border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                Initial Stock *
              </label>
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="w-full h-9 px-3 text-sm bg-[#FAF9F6] border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                Selling Price (₹) *
              </label>
              <input
                type="number"
                min="1"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="1899"
                className="w-full h-9 px-3 text-sm bg-[#FAF9F6] border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                MRP (₹)
              </label>
              <input
                type="number"
                min="1"
                value={form.originalPrice}
                onChange={(e) =>
                  setForm({ ...form, originalPrice: e.target.value })
                }
                placeholder="2299"
                className="w-full h-9 px-3 text-sm bg-[#FAF9F6] border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Image URL
            </label>
            <input
              type="url"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              className="w-full h-9 px-3 text-xs bg-[#FAF9F6] border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                Colour / Finish
              </label>
              <input
                type="text"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                className="w-full h-9 px-3 text-sm bg-[#FAF9F6] border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                Size / Edition
              </label>
              <input
                type="text"
                value={form.size}
                onChange={(e) => setForm({ ...form, size: e.target.value })}
                className="w-full h-9 px-3 text-sm bg-[#FAF9F6] border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Concise material and usage notes..."
              className="w-full p-3 text-sm bg-[#FAF9F6] border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
            />
          </div>

          {formError && <p className="text-xs text-[#C2593F]">{formError}</p>}

          <button
            type="submit"
            className="w-full h-10 rounded-md bg-[#18181B] hover:bg-[#C2593F] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Publish to Storefront
          </button>
        </form>

        {/* Live Inventory Table */}
        <div className="lg:col-span-8 bg-white border border-zinc-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
            <h2 className="font-display font-semibold text-base text-[#18181B]">
              Live Catalogue Inventory
            </h2>
            <span className="text-xs text-zinc-500">
              {products.length} items
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 bg-[#FAF9F6] text-[11px] uppercase tracking-wider text-zinc-500">
                  <th className="py-3 px-4 font-semibold">Product</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Price</th>
                  <th className="py-3 px-4 font-semibold">Stock Level</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-sm">
                {products.map((prod) => (
                  <tr key={prod.id} className="hover:bg-[#FAF9F6]/60">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded bg-[#F4F1EA] border border-zinc-100 overflow-hidden shrink-0">
                          <ImageWithFallback
                            src={prod.images?.[0]}
                            alt={prod.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenDetail(prod.id)}
                          className="font-medium text-[#18181B] hover:text-[#C2593F] text-left cursor-pointer"
                        >
                          {prod.title}
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-zinc-600 whitespace-nowrap">
                      {prod.category}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#18181B] whitespace-nowrap">
                      {formatINR(prod.price)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="inline-flex items-center border border-zinc-200 rounded bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            updateProductStock(prod.id, prod.stock - 1)
                          }
                          aria-label={`Decrease stock for ${prod.title}`}
                          className="px-2 py-1 text-zinc-600 hover:text-[#18181B] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="number"
                          min="0"
                          value={prod.stock}
                          onChange={(e) =>
                            updateProductStock(prod.id, e.target.value)
                          }
                          aria-label={`Stock count for ${prod.title}`}
                          className={`w-12 text-center text-xs font-semibold py-1 focus:outline-none ${
                            prod.stock === 0
                              ? 'text-zinc-400'
                              : prod.stock <= 5
                              ? 'text-[#C2593F]'
                              : 'text-[#18181B]'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateProductStock(prod.id, prod.stock + 1)
                          }
                          aria-label={`Increase stock for ${prod.title}`}
                          className="px-2 py-1 text-zinc-600 hover:text-[#18181B] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => deleteProduct(prod.id)}
                        aria-label={`Delete ${prod.title}`}
                        className="p-1.5 rounded text-zinc-400 hover:text-[#C2593F] hover:bg-zinc-100 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
