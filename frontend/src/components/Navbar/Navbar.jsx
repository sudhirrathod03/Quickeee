import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, ArrowLeft } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import './navbar.css';

export default function Navbar() {
  const { totals } = useStore();
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-left">
          {!isHome && pathname !== '/success' && (
            <Link
              to={pathname === '/coupons' ? '/bag' : '/'}
              className="navbar-back"
              aria-label="Go back"
            >
              <ArrowLeft size={18} />
            </Link>
          )}
          <Link to="/" className="navbar-brand">
            KICKHAUS<span className="navbar-dot">.</span>
          </Link>
        </div>

        <nav className="navbar-actions" aria-label="Main navigation">
          <Link
            to="/bag"
            className="navbar-bag-btn"
            aria-label={`Shopping bag with ${totals.itemCount} items`}
          >
            <ShoppingBag size={18} />
            <span>Bag</span>
            <span
              className={`navbar-badge ${totals.itemCount > 0 ? 'has-items' : ''}`}
            >
              {totals.itemCount}
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}