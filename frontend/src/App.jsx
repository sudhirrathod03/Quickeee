import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <div className="app-shell">
          <Navbar />
          <main className="app-main">
            <Routes>
              <Route path="/" element={<h2>Screen 1: Product Listing</h2>} />
              <Route path="/bag" element={<h2>Screen 2: Bag</h2>} />
              <Route path="/coupons" element={<h2>Screen 3: Coupons</h2>} />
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