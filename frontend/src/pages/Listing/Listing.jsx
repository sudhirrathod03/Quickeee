import { useState, useEffect, useMemo } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import productsData from '../../data/products.json';
import { getDiscountPercent } from '../../utils/formatCurrency';
import { useStore } from '../../context/StoreContext';
import ProductCard from '../../components/ProductCard/ProductCard';
import VariantModal from '../../components/VariantModal/VariantModal';
import './listing.css';

export default function Listing() {
  const { addToBag } = useStore();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProduct, setActiveProduct] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Brief simulated loading state so skeleton UI is visible
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 400);
    return () => clearTimeout(timer);
  }, []);

  const filteredProducts = useMemo(() => {
    let list = productsData.products.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'discount') {
      list = [...list].sort(
        (a, b) =>
          getDiscountPercent(b.mrp, b.price) -
          getDiscountPercent(a.mrp, a.price)
      );
    }

    return list;
  }, [selectedCategory, sortBy, searchQuery]);

  function handleConfirmAdd(product, variant) {
    addToBag(product, variant);
    setToastMsg(`Added ${product.name} (${variant}) to bag`);
    setTimeout(() => setToastMsg(''), 2400);
  }

  function resetFilters() {
    setSelectedCategory('All');
    setSearchQuery('');
    setSortBy('featured');
  }

  return (
    <section className="listing-page">
      <div className="listing-hero">
        <span className="hero-eyebrow">NEW SEASON DROP</span>
        <h1 className="hero-title">Fresh pairs, zero noise.</h1>
        <p className="hero-subtitle">
          Curated runners, retro courts, and daily care essentials. Free
          delivery on orders above ₹999.
        </p>
      </div>

      <div className="listing-controls">
        <div className="category-tabs" role="tablist" aria-label="Filter by category">
          {productsData.categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              className={`category-pill ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="search-sort-row">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search brand or sneaker..."
              aria-label="Search sneakers"
            />
          </div>

          <div className="sort-box">
            <SlidersHorizontal size={16} />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="discount">Highest Discount</option>
            </select>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="product-grid" aria-busy="true">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="skeleton-card">
              <div className="skeleton-img" />
              <div className="skeleton-line short" />
              <div className="skeleton-line" />
              <div className="skeleton-btn" />
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="empty-listing">
          <h3>No sneakers match that filter</h3>
          <p>Try clearing your search or switching back to all categories.</p>
          <button type="button" className="reset-btn" onClick={resetFilters}>
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddClick={setActiveProduct}
            />
          ))}
        </div>
      )}

      {activeProduct && (
        <VariantModal
          product={activeProduct}
          onClose={() => setActiveProduct(null)}
          onConfirm={handleConfirmAdd}
        />
      )}

      {toastMsg && (
        <div className="listing-toast" role="status">
          {toastMsg}
        </div>
      )}
    </section>
  );
}