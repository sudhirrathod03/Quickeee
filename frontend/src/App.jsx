import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import ProductCard from './components/ProductCard/ProductCard';
import VariantModal from './components/VariantModal/VariantModal';
import Coupons from './pages/Coupons/Coupons';
import Listing from './pages/Listing/Listing';
import Bag from './pages/Bag/Bag';
export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <div className="app-shell">
          <Navbar />
          <main className="app-main">
            <Routes>
              <Route path="/" element={<Listing/>} />
              <Route path="/bag" element={<Bag/>} />
              <Route path="/coupons" element={<Coupons/>} />
              <Route path="/checkout" element={<h2>Screen 4: Checkout</h2>} />
              <Route path="/success" element={<h2>Screen 5: Success</h2>} />
            </Routes>
          </main>
          <Footer />
        </div>
      </StoreProvider>
    </BrowserRouter>
  );
}