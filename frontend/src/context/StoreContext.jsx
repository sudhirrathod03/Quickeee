import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { calculateTotals } from '../utils/pricing';

const StoreContext = createContext(null);

const DEFAULT_ADDRESSES = [
  {
    id: 'addr-1',
    name: 'Sudhir Rathod',
    phone: '9876543210',
    line1: '402, Evershine City, Vasai East',
    city: 'Mumbai',
    pincode: '401208',
    tag: 'Home',
  },
];


function loadStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const [bag, setBag] = useState(() => loadStorage('kh_bag', []));
  const [appliedCoupon, setAppliedCoupon] = useState(() =>
    loadStorage('kh_coupon', null)
  );
  const [addresses, setAddresses] = useState(() =>
    loadStorage('kh_addresses', DEFAULT_ADDRESSES)
  );
  const [selectedAddressId, setSelectedAddressId] = useState(() =>
    loadStorage('kh_selected_addr', DEFAULT_ADDRESSES[0].id)
  );
  const [lastOrder, setLastOrder] = useState(() =>
    loadStorage('kh_last_order', null)
  );

  // sync state to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('kh_bag', JSON.stringify(bag));
  }, [bag]);

  useEffect(() => {
    localStorage.setItem('kh_coupon', JSON.stringify(appliedCoupon));
  }, [appliedCoupon]);

  useEffect(() => {
    localStorage.setItem('kh_addresses', JSON.stringify(addresses));
  }, [addresses]);

  useEffect(() => {
    localStorage.setItem('kh_selected_addr', JSON.stringify(selectedAddressId));
  }, [selectedAddressId]);

  useEffect(() => {
    localStorage.setItem('kh_last_order', JSON.stringify(lastOrder));
  }, [lastOrder]);

  // single source of truth for all rupee totals
  const totals = useMemo(
    () => calculateTotals(bag, appliedCoupon),
    [bag, appliedCoupon]
  );

  function addToBag(product, variant) {
    setBag((prev) => {
      const existing = prev.find(
        (item) => item.id === product.id && item.variant === variant
      );
      if (existing) {
        return prev.map((item) =>
          item.id === product.id && item.variant === variant
            ? { ...item, quantity: Math.min(item.quantity + 1, 10) }
            : item
        );
      }
      return [...prev, { ...product, variant, quantity: 1 }];
    });
  }

  function updateQuantity(id, variant, delta) {
    setBag((prev) =>
      prev
        .map((item) =>
          item.id === id && item.variant === variant
            ? { ...item, quantity: Math.min(item.quantity + delta, 10) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }


  function changeVariant(id, oldVariant, newVariant) {
    if (oldVariant === newVariant) return;

    setBag((prev) => {
      const movingItem = prev.find(
        (item) => item.id === id && item.variant === oldVariant
      );
      if (!movingItem) return prev;

      const targetExists = prev.find(
        (item) => item.id === id && item.variant === newVariant
      );

      if (targetExists) {
        return prev
          .filter((item) => !(item.id === id && item.variant === oldVariant))
          .map((item) =>
            item.id === id && item.variant === newVariant
              ? {
                  ...item,
                  quantity: Math.min(item.quantity + movingItem.quantity, 10),
                }
              : item
          );
      }

      return prev.map((item) =>
        item.id === id && item.variant === oldVariant
          ? { ...item, variant: newVariant }
          : item
      );
    });
  }

  function removeFromBag(id, variant) {
    setBag((prev) =>
      prev.filter((item) => !(item.id === id && item.variant === variant))
    );
  }

  function addAddress(newAddress) {
    const addressWithId = { ...newAddress, id: `addr-${Date.now()}` };
    setAddresses((prev) => [addressWithId, ...prev]);
    setSelectedAddressId(addressWithId.id);
  }


  function completeOrder(paymentMethodLabel) {
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 4);

    const selectedAddress =
      addresses.find((a) => a.id === selectedAddressId) || addresses[0];

    const orderSnapshot = {
      orderId: `KH-${Math.floor(100000 + Math.random() * 900000)}`,
      placedAt: new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      estimatedDelivery: deliveryDate.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      }),
      paymentMethod: paymentMethodLabel,
      address: selectedAddress,
      items: bag,
      totals,
    };

    setLastOrder(orderSnapshot);
    setBag([]);
    setAppliedCoupon(null);
    return orderSnapshot;
  }

  return (
    <StoreContext.Provider
      value={{
        bag,
        appliedCoupon,
        setAppliedCoupon,
        addresses,
        selectedAddressId,
        setSelectedAddressId,
        addAddress,
        lastOrder,
        totals,
        addToBag,
        updateQuantity,
        changeVariant,
        removeFromBag,
        completeOrder,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}