import { useEffect, useRef, useState } from 'react'
import { X, Check } from 'lucide-react'
import { UK_SIZES } from '../../data/catalogueOptions.js'
import { formatPrice, isSizeAvailable } from '../../utils/products.js'

export default function SizeSelector({ product, onClose, onSizeSelect, onConfirm, confirmLabel = 'Save size', initialSize = null, error = '' }) {
  const dialog = useRef(null)
  const [selectedSize, setSelectedSize] = useState(initialSize)

  useEffect(() => {
    const element = dialog.current
    const previouslyFocused = document.activeElement
    const previousOverflow = document.body.style.overflow
    element.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      element.close()
      document.body.style.overflow = previousOverflow
      if (previouslyFocused?.isConnected) previouslyFocused.focus()
      else document.getElementById('main-content')?.focus()
    }
  }, [])

  function selectSize(size) {
    if (!isSizeAvailable(product, size)) return
    setSelectedSize(size)
    onSizeSelect?.(product, size)
  }

  return (
    <dialog ref={dialog} className="size-dialog" aria-labelledby="size-title" aria-describedby="size-help" onCancel={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <div className="size-dialog-content">
        <button className="icon-button dialog-close" onClick={onClose} aria-label="Close size selector" autoFocus><X size={22} /></button>
        <img className="dialog-image" src={product.image} alt={`${product.name} sneaker`} width="1536" height="1024" />
        <div className="dialog-details">
          <p className="eyebrow">{product.brand} / {product.category}</p>
          <h2 id="size-title">{product.name}</h2>
          <p className="dialog-price">{formatPrice(product.price)} <del>{formatPrice(product.mrp)}</del></p>
          <fieldset>
            <legend>Select your UK size</legend>
            <div className="size-options">{UK_SIZES.map((size) => (
              <button className="size-option" key={size} disabled={!isSizeAvailable(product, size)} aria-pressed={selectedSize === size} aria-label={`UK ${size}${isSizeAvailable(product, size) ? '' : ', unavailable'}`} onClick={() => selectSize(size)}>{size}</button>
            ))}</div>
          </fieldset>
          <p className="size-help" id="size-help">Crossed-out sizes are currently unavailable.</p>
          <p className="selection-status" role="status">{selectedSize ? <><Check size={17} aria-hidden="true" /> UK {selectedSize} selected</> : 'Choose a size to check your fit.'}</p>
          {error && <p className="cart-error" role="alert">{error}</p>}
          {onConfirm ? <button className="button button-dark" disabled={!isSizeAvailable(product, selectedSize)} onClick={() => onConfirm(selectedSize)}>{confirmLabel}</button> : <button className="button button-dark" onClick={onClose}>Continue exploring</button>}
        </div>
      </div>
    </dialog>
  )
}
