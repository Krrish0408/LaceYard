import { Link, useLocation, useSearchParams } from 'react-router'
import useCart from '../../hooks/useCart.js'
import { Search, ShoppingBag, X } from 'lucide-react'

export default function Header() {
  const { itemCount } = useCart()
  const { pathname } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  function updateSearch(value) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set('q', value)
    else next.delete('q')
    setSearchParams(next, { replace: true, preventScrollReset: true })
  }
  return (
    <header className="site-header">
      <div className="container header-content">
        <Link className="wordmark" to="/" aria-label="LACEYARD home">LACEYARD.</Link>
        <nav className="site-nav" aria-label="Main navigation"><Link to="/#catalogue">Sneakers</Link></nav>
        {pathname === '/' && <form className="header-search" role="search" onSubmit={(event) => { event.preventDefault(); document.getElementById('catalogue')?.scrollIntoView({ behavior: 'auto' }) }}>
          <Search size={20} aria-hidden="true" />
          <label className="sr-only" htmlFor="sneaker-search">Search sneakers</label>
          <input id="sneaker-search" type="search" placeholder="Search sneakers" value={query} onChange={(event) => updateSearch(event.target.value)} />
          {query && <button type="button" className="icon-button" onClick={() => updateSearch('')} aria-label="Clear search"><X size={16} /></button>}
        </form>}
        <Link className="bag-link" to="/bag" aria-label={`Shopping bag, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}><ShoppingBag size={26} strokeWidth={1.6} aria-hidden="true" /><span className="bag-count">{itemCount}</span></Link>
      </div>
    </header>
  )
}
