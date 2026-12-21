import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import banks from "../../data/banks.json";
import { useStore } from "../../context/StoreContext";
import { formatINR } from "../../utils/formatCurrency";
import {
  validateUpiId,
  formatCardNumber,
  detectCardNetwork,
  formatExpiry,
  validateCard,
  validateAddress,
} from "../../utils/validators";
import "./checkout.css";

const UPI_APPS = ["Google Pay", "PhonePe", "Paytm"];

function getDigits(text) {
  let result = "";
  for (let i = 0; i < text.length; i++) {
    if (text[i] >= "0" && text[i] <= "9") {
      result += text[i];
    }
  }
  return result;
}

export default function Checkout() {
  const navigate = useNavigate();
  const {
    bag,
    totals,
    appliedCoupon,
    addresses,
    selectedAddressId,
    setSelectedAddressId,
    addAddress,
    completeOrder,
  } = useStore();


  const [addrMode, setAddrMode] = useState("view"); 
  const [newAddr, setNewAddr] = useState({
    name: "",
    phone: "",
    line1: "",
    city: "",
    pincode: "",
  });
  const [addrErr, setAddrErr] = useState("");


  const [method, setMethod] = useState("upi");
  const [upiApp, setUpiApp] = useState("");
  const [upiId, setUpiId] = useState("");
  const [card, setCard] = useState({
    number: "",
    expiry: "",
    cvv: "",
    name: "",
  });
  const [bankId, setBankId] = useState("");
  const [loading, setLoading] = useState(false);

  if (bag.length === 0) {
    return (
      <div className="ck-empty">
        <h2>Your bag is empty</h2>
        <Link to="/" className="ck-btn">
          Back to Shop
        </Link>
      </div>
    );
  }


  const activeMethod =
    method === "cod" && !totals.isCodAllowed ? "upi" : method;
  const address =
    addresses.find((a) => a.id === selectedAddressId) || addresses[0];

  const upiError = upiId.trim() ? validateUpiId(upiId) : "";
  const cardNetwork = detectCardNetwork(card.number);
  const cardErrors = validateCard(card);

  function isPaymentValid() {
    if (activeMethod === "upi") {
      return upiApp !== "" || (upiId.trim() !== "" && upiError === "");
    }
    if (activeMethod === "card") {
      return Object.keys(cardErrors).length === 0;
    }
    if (activeMethod === "netbanking") {
      return bankId !== "";
    }
    return totals.isCodAllowed;
  }

  const canPay = isPaymentValid() && !loading && Boolean(address);

  function saveAddress(e) {
    e.preventDefault();
    const errs = validateAddress(newAddr);
    const firstErr = Object.values(errs)[0];
    if (firstErr) {
      setAddrErr(firstErr);
      return;
    }
    addAddress({ ...newAddr, tag: "Home" });
    setNewAddr({ name: "", phone: "", line1: "", city: "", pincode: "" });
    setAddrErr("");
    setAddrMode("view");
  }

  function getMethodLabel() {
    if (activeMethod === "upi") {
      return upiApp ? `UPI (${upiApp})` : `UPI (${upiId.trim()})`;
    }
    if (activeMethod === "card") {
      const last4 = getDigits(card.number).slice(-4);
      return `${cardNetwork || "Card"} •••• ${last4}`;
    }
    if (activeMethod === "netbanking") {
      const bank = banks.find((b) => b.id === bankId);
      return `Net Banking (${bank ? bank.name : "Bank"})`;
    }
    return "Cash on Delivery";
  }

  function handlePay() {
    if (!canPay) return;
    setLoading(true);
    setTimeout(() => {
      completeOrder(getMethodLabel());
      navigate("/success");
    }, 1200);
  }

  let btnText = `Pay ${formatINR(totals.amountPayable)}`;
  if (loading) {
    btnText = "Processing...";
  } else if (activeMethod === "cod") {
    btnText = `Place Order · ${formatINR(totals.amountPayable)}`;
  }

  return (
    <section className="ck-page">
      <h1>Checkout</h1>
      <p className="ck-sub">Demo checkout — no real payment is processed.</p>

      <div className="ck-grid">
        <div className="ck-left">

          <div className="ck-card">
            <div className="ck-row">
              <h2>Delivery Address</h2>
              <button
                type="button"
                className="ck-link"
                onClick={() =>
                  setAddrMode(addrMode === "view" ? "list" : "view")
                }
              >
                {addrMode === "view" ? "Change" : "Close"}
              </button>
            </div>

            {addrMode === "view" && address && (
              <p className="ck-addr">
                <strong>{address.name}</strong>
                <br />
                {address.line1}, {address.city} - {address.pincode}
                <br />
                +91 {address.phone}
              </p>
            )}

            {addrMode === "list" && (
              <div className="ck-stack">
                {addresses.map((a) => (
                  <label key={a.id} className="ck-radio">
                    <input
                      type="radio"
                      name="addr"
                      checked={a.id === selectedAddressId}
                      onChange={() => {
                        setSelectedAddressId(a.id);
                        setAddrMode("view");
                      }}
                    />
                    <span>
                      <strong>{a.name}</strong> — {a.line1}, {a.city} (
                      {a.pincode})
                    </span>
                  </label>
                ))}
                <button
                  type="button"
                  className="ck-outline"
                  onClick={() => setAddrMode("add")}
                >
                  + Add New Address
                </button>
              </div>
            )}

            {addrMode === "add" && (
              <form className="ck-stack" onSubmit={saveAddress}>
                <input
                  placeholder="Full Name"
                  aria-label="Full Name"
                  value={newAddr.name}
                  onChange={(e) =>
                    setNewAddr({ ...newAddr, name: e.target.value })
                  }
                />
                <input
                  placeholder="10-digit Mobile"
                  aria-label="Mobile Number"
                  maxLength={10}
                  value={newAddr.phone}
                  onChange={(e) =>
                    setNewAddr({ ...newAddr, phone: getDigits(e.target.value) })
                  }
                />
                <input
                  placeholder="House / Street / Area"
                  aria-label="Address"
                  value={newAddr.line1}
                  onChange={(e) =>
                    setNewAddr({ ...newAddr, line1: e.target.value })
                  }
                />
                <div className="ck-two">
                  <input
                    placeholder="City"
                    aria-label="City"
                    value={newAddr.city}
                    onChange={(e) =>
                      setNewAddr({ ...newAddr, city: e.target.value })
                    }
                  />
                  <input
                    placeholder="6-digit Pincode"
                    aria-label="Pincode"
                    maxLength={6}
                    value={newAddr.pincode}
                    onChange={(e) =>
                      setNewAddr({
                        ...newAddr,
                        pincode: getDigits(e.target.value),
                      })
                    }
                  />
                </div>
                {addrErr && <small className="ck-err">{addrErr}</small>}
                <button type="submit" className="ck-btn">
                  Save Address
                </button>
              </form>
            )}
          </div>


          <div className="ck-card">
            <h2>Payment Method</h2>

            <div className="ck-tabs">
              <button
                type="button"
                className={activeMethod === "upi" ? "ck-tab active" : "ck-tab"}
                onClick={() => setMethod("upi")}
              >
                UPI
              </button>
              <button
                type="button"
                className={activeMethod === "card" ? "ck-tab active" : "ck-tab"}
                onClick={() => setMethod("card")}
              >
                Card
              </button>
              <button
                type="button"
                className={
                  activeMethod === "netbanking" ? "ck-tab active" : "ck-tab"
                }
                onClick={() => setMethod("netbanking")}
              >
                Net Banking
              </button>
              <button
                type="button"
                disabled={!totals.isCodAllowed}
                className={activeMethod === "cod" ? "ck-tab active" : "ck-tab"}
                onClick={() => setMethod("cod")}
              >
                COD
              </button>
            </div>
            {!totals.isCodAllowed && (
              <small className="ck-sub">
                COD is only available below ₹5,000.
              </small>
            )}

            {activeMethod === "upi" && (
              <div className="ck-stack">
                <div className="ck-picks">
                  {UPI_APPS.map((app) => (
                    <button
                      key={app}
                      type="button"
                      className={upiApp === app ? "ck-pick active" : "ck-pick"}
                      onClick={() => {
                        setUpiApp(app);
                        setUpiId("");
                      }}
                    >
                      {app}
                    </button>
                  ))}
                </div>
                <input
                  placeholder="Or enter UPI ID (e.g. name@okaxis)"
                  aria-label="UPI ID"
                  value={upiId}
                  onChange={(e) => {
                    setUpiId(e.target.value);
                    setUpiApp("");
                  }}
                />
                {upiError && <small className="ck-err">{upiError}</small>}
              </div>
            )}

            {activeMethod === "card" && (
              <div className="ck-stack">
                <input
                  placeholder="Card Number"
                  aria-label="Card Number"
                  inputMode="numeric"
                  value={card.number}
                  onChange={(e) =>
                    setCard({
                      ...card,
                      number: formatCardNumber(e.target.value),
                    })
                  }
                />
                {cardNetwork && (
                  <small className="ck-badge">{cardNetwork} detected</small>
                )}
                {card.number && cardErrors.number && (
                  <small className="ck-err">{cardErrors.number}</small>
                )}
                <div className="ck-two">
                  <input
                    placeholder="MM/YY"
                    aria-label="Expiry Date"
                    inputMode="numeric"
                    value={card.expiry}
                    onChange={(e) =>
                      setCard({ ...card, expiry: formatExpiry(e.target.value) })
                    }
                  />
                  <input
                    placeholder="CVV"
                    aria-label="CVV"
                    type="password"
                    inputMode="numeric"
                    maxLength={3}
                    value={card.cvv}
                    onChange={(e) =>
                      setCard({ ...card, cvv: getDigits(e.target.value) })
                    }
                  />
                </div>
                {card.expiry && cardErrors.expiry && (
                  <small className="ck-err">{cardErrors.expiry}</small>
                )}
                {card.cvv && cardErrors.cvv && (
                  <small className="ck-err">{cardErrors.cvv}</small>
                )}
                <input
                  placeholder="Name on Card"
                  aria-label="Name on Card"
                  value={card.name}
                  onChange={(e) => setCard({ ...card, name: e.target.value })}
                />
                {card.name && cardErrors.name && (
                  <small className="ck-err">{cardErrors.name}</small>
                )}
              </div>
            )}

            {activeMethod === "netbanking" && (
              <div className="ck-stack">
                <div className="ck-picks">
                  {banks
                    .filter((b) => b.popular)
                    .map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        className={
                          bankId === b.id ? "ck-pick active" : "ck-pick"
                        }
                        onClick={() => setBankId(b.id)}
                      >
                        {b.name}
                      </button>
                    ))}
                </div>
                <select
                  aria-label="Select Bank"
                  value={bankId}
                  onChange={(e) => setBankId(e.target.value)}
                >
                  <option value="">All banks...</option>
                  {banks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {activeMethod === "cod" && (
              <p className="ck-sub">
                Pay {formatINR(totals.amountPayable)} at your doorstep.
              </p>
            )}
          </div>
        </div>


        <aside className="ck-card ck-summary">
          <h2>Order Summary ({totals.itemCount})</h2>
          {bag.map((item) => (
            <div key={`${item.id}-${item.variant}`} className="ck-line">
              <span>
                {item.name} ({item.variant}) × {item.quantity}
              </span>
              <span>{formatINR(item.price * item.quantity)}</span>
            </div>
          ))}
          <hr className="ck-hr" />
          <div className="ck-line">
            <span>Total MRP</span>
            <span>{formatINR(totals.totalMrp)}</span>
          </div>
          <div className="ck-line green">
            <span>Discount</span>
            <span>− {formatINR(totals.productDiscount)}</span>
          </div>
          {totals.couponDiscount > 0 && (
            <div className="ck-line green">
              <span>Coupon ({appliedCoupon?.code})</span>
              <span>− {formatINR(totals.couponDiscount)}</span>
            </div>
          )}
          <div className="ck-line">
            <span>Delivery</span>
            <span>
              {totals.deliveryFee === 0
                ? "FREE"
                : formatINR(totals.deliveryFee)}
            </span>
          </div>
          <hr className="ck-hr" />
          <div className="ck-line total">
            <span>Total</span>
            <span>{formatINR(totals.amountPayable)}</span>
          </div>

          <button
            type="button"
            className="ck-btn ck-desktop-btn"
            disabled={!canPay}
            onClick={handlePay}
          >
            {btnText}
          </button>
        </aside>
      </div>

      <div className="ck-mobile-bar">
        <strong>{formatINR(totals.amountPayable)}</strong>
        <button
          type="button"
          className="ck-btn"
          disabled={!canPay}
          onClick={handlePay}
        >
          {btnText}
        </button>
      </div>
    </section>
  );
}
