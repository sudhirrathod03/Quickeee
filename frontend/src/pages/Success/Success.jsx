import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../utils/formatCurrency';
import './success.css';

export default function Success() {
  const { lastOrder } = useStore();

  if (!lastOrder) {
    return (
      <div className="success-box">
        <h2>No order yet</h2>
        <p className="success-sub">Place an order first to see confirmation details.</p>
        <Link to="/" className="success-btn">Go to Shop</Link>
      </div>
    );
  }

  return (
    <section className="success-box">
      <div className="check-circle" aria-hidden="true">✓</div>
      <h1>Order Confirmed!</h1>
      <p className="success-sub">Thanks for shopping with KICKHAUS (mock order).</p>

      <div className="detail-row">
        <span>Order ID</span>
        <strong>{lastOrder.orderId}</strong>
      </div>
      <div className="detail-row">
        <span>{lastOrder.paymentMethod === 'Cash on Delivery' ? 'Amount to Pay' : 'Amount Paid'}</span>
        <strong>{formatINR(lastOrder.totals.amountPayable)}</strong>
      </div>
      <div className="detail-row">
        <span>Payment Method</span>
        <strong>{lastOrder.paymentMethod}</strong>
      </div>
      <div className="detail-row">
        <span>Date &amp; Time</span>
        <strong>{lastOrder.placedAt}</strong>
      </div>
      <div className="detail-row">
        <span>Estimated Delivery</span>
        <strong className="green">{lastOrder.estimatedDelivery}</strong>
      </div>

      <div className="items-box">
        <h3>Items ({lastOrder.totals.itemCount})</h3>
        {lastOrder.items.map((item) => (
          <div key={`${item.id}-${item.variant}`} className="detail-row">
            <span>{item.name} ({item.variant}) × {item.quantity}</span>
            <strong>{formatINR(item.price * item.quantity)}</strong>
          </div>
        ))}
      </div>

      <Link to="/" className="success-btn">Continue Shopping</Link>
    </section>
  );
}