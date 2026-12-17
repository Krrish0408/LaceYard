import { SearchX } from 'lucide-react'

export default function EmptyState({ onClear }) {
  return (
    <div className="empty-state" role="status">
      <SearchX size={32} strokeWidth={1.5} aria-hidden="true" />
      <h3>No pairs found.</h3>
      <p>Try another search or give your filters a fresh start.</p>
      <button className="button button-dark" onClick={onClear}>Clear filters</button>
    </div>
  )
}
