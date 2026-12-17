import { Outlet, useLocation } from 'react-router'
import { useEffect } from 'react'
import useCart from '../../hooks/useCart.js'
import Header from './Header.jsx'
import Footer from './Footer.jsx'

export default function Layout() {
  const { feedback, dispatch } = useCart()
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash === '#catalogue') document.getElementById('catalogue')?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return (
    <div className={`site-layout${['/bag', '/checkout', '/order-success'].includes(pathname) ? ` bag-layout${pathname === '/order-success' ? ' success-layout' : ''}` : ''}`}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header />
      <div className="cart-announcement" role="status" aria-live="polite">
        {feedback?.success && <div className="cart-notice"><span>{feedback.message}</span><button className="text-button" onClick={() => dispatch({ type: 'CLEAR_FEEDBACK' })}>Dismiss</button></div>}
      </div>
      <main id="main-content" tabIndex={-1} className={`container page-content${pathname === '/' ? ' storefront' : ''}`}><Outlet /></main>
      <Footer />
    </div>
  )
}
