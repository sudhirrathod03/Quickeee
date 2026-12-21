import { useState } from 'react';
import { X } from 'lucide-react';
import { formatINR } from '../../utils/formatCurrency';
import './variantModel.css';


export default function VariantModal({ product, onClose, onConfirm }) {
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);

  function handleConfirm() {
    onConfirm(product, selectedVariant);
    onClose();
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="modal-brand">{product.brand}</span>
            <h3 className="modal-title">{product.name}</h3>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close size selector"
          >
            <X size={18} />
          </button>
        </div>

        <p className="modal-price">{formatINR(product.price)}</p>

        <div className="modal-section">
          <p className="modal-label">Select Size / Variant</p>
          <div className="variant-grid">
            {product.variants.map((variant) => (
              <button
                key={variant}
                type="button"
                className={`variant-pill ${
                  selectedVariant === variant ? 'active' : ''
                }`}
                onClick={() => setSelectedVariant(variant)}
              >
                {variant}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="modal-confirm-btn"
          onClick={handleConfirm}
        >
          Add {selectedVariant} to Bag
        </button>
      </div>
    </div>
  );
}