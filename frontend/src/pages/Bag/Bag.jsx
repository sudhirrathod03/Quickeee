import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Trash2,
  Tag,
  Truck,
  ShoppingBag,
  ChevronRight,
  X,
  RotateCcw,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../utils/formatCurrency';
import './bag.css';

export default function Bag() {
  const navigate = useNavigate();
  const {
    bag,
    totals,
    appliedCoupon,
    setAppliedCoupon,
    updateQuantity,
    changeVariant,
    removeFromBag,
    addToBag,
  } = useStore();

  const [lastRemoved, setLastRemoved] = useState(null);

  function handleRemove(item) {
    removeFromBag(item.id, item.variant);
    setLastRemoved(item);
    setTimeout(() => {
      setLastRemoved((prev) =>
        prev && prev.id === item.id && prev.variant === item.variant
          ? null
          : prev
      );
    }, 4500);
  }

  function handleUndo() {
    if (!lastRemoved) return;
    for (let i = 0; i < lastRemoved.quantity; i++) {
      addToBag(lastRemoved, lastRemoved.variant);
    }
    setLastRemoved(null);
  }

  if (bag.length === 0) {
    return (
      <section className="bag-empty">
        <div className="bag-empty-icon">
          <ShoppingBag size={36} />
        </div>
        <h2>Your bag is empty</h2>
        <p>Looks like you haven&apos;t picked a pair yet. Explore the latest drop.</p>
        <Link to="/" className="bag-shop-btn">
          Browse Sneakers
        </Link>

        {lastRemoved && (
          <div className="undo-bar">
            <span>Removed {lastRemoved.name}</span>
            <button type="button" onClick={handleUndo}>
              <RotateCcw size={14} /> Undo
            </button>
          </div>
        )}
      </section>
    );
  }

  const freeDeliveryProgress = Math.min(
    100,
    Math.round((totals.subtotal / 1000) * 100)
  );

  return (
    <section className="bag-page">
      <div className="bag-header">
        <h1>Your Bag</h1>
        <span className="bag-count">{totals.itemCount} item(s)</span>
      </div>


      <div
        className={`delivery-banner ${totals.isFreeDelivery ? 'unlocked' : ''}`}
      >
        <div className="delivery-banner-text">
          <Truck size={18} />
          {totals.isFreeDelivery ? (
            <span>
              <strong>Free delivery unlocked!</strong> You saved ₹49 on shipping.
            </span>
          ) : (
            <span>
              Add <strong>{formatINR(totals.amountForFreeDelivery)}</strong> more
              for <strong>FREE delivery</strong> (otherwise ₹49).
            </span>
          )}
        </div>
        <div className="delivery-progress-track">
          <div
            className="delivery-progress-fill"
            style={{ width: `${freeDeliveryProgress}%` }}
          />
        </div>
      </div>

      <div className="bag-layout">

        <div className="bag-items-list">
          {bag.map((item) => (
            <article
              key={`${item.id}-${item.variant}`}
              className="bag-item-card"
            >
              <img
                src={item.image}
                alt={item.name}
                className="bag-item-img"
              />

              <div className="bag-item-details">
                <div className="bag-item-top">
                  <div>
                    <span className="bag-item-brand">{item.brand}</span>
                    <h3 className="bag-item-name">{item.name}</h3>
                  </div>
                  <button
                    type="button"
                    className="bag-remove-btn"
                    onClick={() => handleRemove(item)}
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="bag-item-controls">

                  <label className="bag-variant-label">
                    <span>Size:</span>
                    <select
                      value={item.variant}
                      onChange={(e) =>
                        changeVariant(item.id, item.variant, e.target.value)
                      }
                      aria-label={`Change size for ${item.name}`}
                    >
                      {item.variants.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </label>


                  <div className="qty-stepper" aria-label="Quantity">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.variant, -1)}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.variant, 1)}
                      disabled={item.quantity >= 10}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="bag-item-price-row">
                  <span className="bag-item-price">
                    {formatINR(item.price * item.quantity)}
                  </span>
                  <span className="bag-item-mrp">
                    {formatINR(item.mrp * item.quantity)}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>


        <aside className="bag-summary-col">

          <div className="coupon-box">
            <div className="coupon-box-header">
              <Tag size={17} />
              <span>Coupons &amp; Offers</span>
            </div>

            {appliedCoupon && totals.isCouponValid ? (
              <div className="applied-coupon-row">
                <div>
                  <span className="applied-code">{appliedCoupon.code}</span>
                  <p className="applied-saving">
                    Saved {formatINR(totals.couponDiscount)} with this coupon
                  </p>
                </div>
                <button
                  type="button"
                  className="remove-coupon-btn"
                  onClick={() => setAppliedCoupon(null)}
                  aria-label="Remove coupon"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <Link to="/coupons" className="apply-coupon-link">
                <span>View &amp; apply available coupons</span>
                <ChevronRight size={18} />
              </Link>
            )}

            {appliedCoupon && !totals.isCouponValid && (
              <p className="coupon-warning">
                {appliedCoupon.code} requires a minimum order of{' '}
                {formatINR(appliedCoupon.minOrder)}.{' '}
                <Link to="/coupons">Change coupon</Link>
              </p>
            )}
          </div>


          <div className="price-card">
            <h2 className="price-card-title">Price Breakdown</h2>

            <div className="price-row">
              <span>Total MRP</span>
              <span>{formatINR(totals.totalMrp)}</span>
            </div>

            <div className="price-row discount">
              <span>Product Discount</span>
              <span>− {formatINR(totals.productDiscount)}</span>
            </div>

            {totals.couponDiscount > 0 && (
              <div className="price-row discount">
                <span>Coupon Discount ({appliedCoupon.code})</span>
                <span>− {formatINR(totals.couponDiscount)}</span>
              </div>
            )}

            <div className="price-row">
              <span>Delivery Fee</span>
              <span>
                {totals.deliveryFee === 0 ? (
                  <strong className="free-text">FREE</strong>
                ) : (
                  formatINR(totals.deliveryFee)
                )}
              </span>
            </div>

            <div className="price-divider" />

            <div className="price-row total">
              <span>Amount Payable</span>
              <span>{formatINR(totals.amountPayable)}</span>
            </div>

            {totals.totalSavings > 0 && (
              <div className="savings-pill">
                You&apos;re saving {formatINR(totals.totalSavings)} on this order
              </div>
            )}

            <button
              type="button"
              className="checkout-cta-btn"
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout · {formatINR(totals.amountPayable)}
            </button>
          </div>
        </aside>
      </div>

      {lastRemoved && (
        <div className="undo-bar">
          <span>Removed {lastRemoved.name}</span>
          <button type="button" onClick={handleUndo}>
            <RotateCcw size={14} /> Undo
          </button>
        </div>
      )}
    </section>
  );
}