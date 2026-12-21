import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tag, CheckCircle2, Lock, Sparkles, Copy, Check } from 'lucide-react';
import couponsData from '../../data/coupons.json';
import { useStore } from '../../context/StoreContext';
import { evaluateCoupon } from '../../utils/pricing';
import { formatINR } from '../../utils/formatCurrency';
import './coupons.css';

export default function Coupons() {
  const navigate = useNavigate();
  const { totals, appliedCoupon, setAppliedCoupon } = useStore();

  const [manualCode, setManualCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedCode, setCopiedCode] = useState('');

  const { available, unavailable, bestCode } = useMemo(() => {
    const avail = [];
    const unavail = [];

    couponsData.forEach((coupon) => {
      const result = evaluateCoupon(coupon, totals.subtotal);
      if (result.isEligible) {
        avail.push({ ...coupon, ...result });
      } else {
        unavail.push({ ...coupon, ...result });
      }
    });

    // Highest savings first
    avail.sort((a, b) => b.discount - a.discount);
    // Closest to unlocking first
    unavail.sort((a, b) => a.shortfall - b.shortfall);

    return {
      available: avail,
      unavailable: unavail,
      bestCode: avail.length > 0 ? avail[0].code : null,
    };
  }, [totals.subtotal]);

  function handleApplyCoupon(coupon) {
    setAppliedCoupon(coupon);
    navigate('/bag');
  }

  function handleManualSubmit(e) {
    e.preventDefault();
    const cleaned = manualCode.trim().toUpperCase();

    if (!cleaned) {
      setErrorMsg('Please enter a coupon code.');
      return;
    }

    const found = couponsData.find((c) => c.code === cleaned);
    if (!found) {
      setErrorMsg('Invalid coupon code. Check the spelling or pick one below.');
      return;
    }

    const result = evaluateCoupon(found, totals.subtotal);
    if (!result.isEligible) {
      setErrorMsg(
        `Add ${formatINR(result.shortfall)} more to unlock ${found.code}.`
      );
      return;
    }

    setErrorMsg('');
    handleApplyCoupon(found);
  }

  function handleCopy(code) {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 1800);
  }

  return (
    <section className="coupons-page">
      <div className="coupons-header">
        <h1>Coupons &amp; Offers</h1>
        <p className="coupons-subtext">
          Current bag subtotal: <strong>{formatINR(totals.subtotal)}</strong>
        </p>
      </div>


      <form className="manual-coupon-form" onSubmit={handleManualSubmit} noValidate>
        <div className="manual-input-row">
          <input
            type="text"
            value={manualCode}
            onChange={(e) => {
              setManualCode(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Enter coupon code (e.g. KICK15)"
            aria-label="Enter coupon code"
          />
          <button type="submit">Apply</button>
        </div>
        {errorMsg && (
          <p className="manual-error" role="alert">
            {errorMsg}
          </p>
        )}
      </form>


      <div className="coupons-section">
        <h2 className="coupons-section-title">
          Available for your bag ({available.length})
        </h2>

        {available.length === 0 ? (
          <div className="no-coupons-box">
            No coupons are unlocked yet. Add a bit more to your bag to unlock
            the offers below.
          </div>
        ) : (
          <div className="coupons-list">
            {available.map((coupon) => {
              const isApplied = appliedCoupon?.code === coupon.code;
              const isBest = coupon.code === bestCode;

              return (
                <article
                  key={coupon.code}
                  className={`coupon-card ${isApplied ? 'applied' : ''}`}
                >
                  <div className="coupon-card-top">
                    <div className="coupon-code-group">
                      <span className="coupon-code-pill">
                        <Tag size={14} />
                        {coupon.code}
                      </span>
                      <button
                        type="button"
                        className="copy-code-btn"
                        onClick={() => handleCopy(coupon.code)}
                        aria-label={`Copy ${coupon.code}`}
                      >
                        {copiedCode === coupon.code ? (
                          <>
                            <Check size={13} /> Copied
                          </>
                        ) : (
                          <>
                            <Copy size={13} /> Copy
                          </>
                        )}
                      </button>
                      {isBest && (
                        <span className="best-offer-badge">
                          <Sparkles size={12} /> Best Offer
                        </span>
                      )}
                    </div>

                    {isApplied ? (
                      <button
                        type="button"
                        className="coupon-remove-btn"
                        onClick={() => setAppliedCoupon(null)}
                      >
                        <CheckCircle2 size={15} /> Applied · Remove
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="coupon-apply-btn"
                        onClick={() => handleApplyCoupon(coupon)}
                      >
                        Apply
                      </button>
                    )}
                  </div>

                  <h3 className="coupon-title">{coupon.title}</h3>
                  <p className="coupon-desc">{coupon.description}</p>

                  <div className="coupon-meta">
                    <span className="coupon-saving-tag">
                      You save {formatINR(coupon.discount)}
                    </span>
                    <span>Min. order {formatINR(coupon.minOrder)}</span>
                    <span>Expires {coupon.expiry}</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>


      {unavailable.length > 0 && (
        <div className="coupons-section">
          <h2 className="coupons-section-title">
            Unavailable ({unavailable.length})
          </h2>

          <div className="coupons-list">
            {unavailable.map((coupon) => (
              <article key={coupon.code} className="coupon-card unavailable">
                <div className="coupon-card-top">
                  <span className="coupon-code-pill muted">
                    <Lock size={14} />
                    {coupon.code}
                  </span>
                  <span className="unlock-reason">
                    Add {formatINR(coupon.shortfall)} more to unlock
                  </span>
                </div>

                <h3 className="coupon-title">{coupon.title}</h3>
                <p className="coupon-desc">{coupon.description}</p>

                <div className="coupon-meta">
                  <span>Min. order {formatINR(coupon.minOrder)}</span>
                  <span>Expires {coupon.expiry}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}