import { formatINR, getDiscountPercent } from '../../utils/formatCurrency';
import './productCard.css';

export default function ProductCard({ product, onAddClick }) {
  const discount = getDiscountPercent(product.mrp, product.price);

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <img
          src={product.image}
          alt={`${product.brand} ${product.name}`}
          className="product-image"
          loading="lazy"
        />
        {product.tag && <span className="product-tag">{product.tag}</span>}
      </div>

      <div className="product-info">
        <span className="product-brand">{product.brand}</span>
        <h3 className="product-name">{product.name}</h3>

        <div className="product-pricing">
          <span className="product-price">{formatINR(product.price)}</span>
          <span className="product-mrp">{formatINR(product.mrp)}</span>
          {discount > 0 && (
            <span className="product-discount">{discount}% OFF</span>
          )}
        </div>

        <button
          type="button"
          className="product-add-btn"
          onClick={() => onAddClick(product)}
        >
          Add to Bag
        </button>
      </div>
    </article>
  );
}