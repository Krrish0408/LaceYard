import { ArrowDownUp } from 'lucide-react'

export default function SortDropdown({ value, onChange }) {
  return (
    <label className="sort-control">
      <ArrowDownUp size={17} aria-hidden="true" /><span className="sr-only">Sort sneakers</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="featured">Featured</option>
        <option value="price-low">Price: low to high</option>
        <option value="price-high">Price: high to low</option>
        <option value="discount">Highest discount</option>
      </select>
    </label>
  )
}
