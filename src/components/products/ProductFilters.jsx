import { UK_SIZES } from '../../data/catalogueOptions.js'

export default function ProductFilters({ size, onSizeChange, onClear }) {
  return (
    <div className="filter-panel" id="product-filters">
      <fieldset>
        <legend>Filter by UK size <span>In-stock pairs only</span></legend>
        <div className="filter-sizes">{UK_SIZES.map((value) => (
          <button key={value} className="size-option" aria-pressed={size === String(value)} onClick={() => onSizeChange(size === String(value) ? '' : String(value))}>{value}</button>
        ))}</div>
      </fieldset>
      <button className="text-button" onClick={onClear}>Clear filters</button>
    </div>
  )
}
