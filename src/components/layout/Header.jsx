import { Link, NavLink } from 'react-router'

function Header() {
  return (
    <header className="site-header">
      <div className="container header-content">
        <Link className="wordmark" to="/" aria-label="LACEYARD home">
          LACEYARD.
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
          <NavLink to="/" end>Shop</NavLink>
          <NavLink to="/bag">Bag</NavLink>
        </nav>
      </div>
    </header>
  )
}

export default Header
