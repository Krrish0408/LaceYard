import { Outlet, useLocation } from 'react-router'
import { useEffect, useState } from 'react'
import useCart from '../../hooks/useCart.js'
import Header from './Header.jsx'
import Footer from './Footer.jsx'

export default function Layout() {
  const { feedback, dispatch } = useCart()
  const [fadingFeedback, setFadingFeedback] = useState(null)
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!feedback?.success) return

    // Fade during the last 200ms, then remove the success notice at five seconds.
    // Track the feedback object so even identical new messages start fresh.
    const fadeTimer = setTimeout(() => setFadingFeedback(feedback), 4800)
    const dismissTimer = setTimeout(() => dispatch({ type: 'CLEAR_FEEDBACK' }), 5000)
    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(dismissTimer)
    }
  }, [feedback, dispatch])
  useEffect(() => {
    if (hash === '#catalogue') document.getElementById('catalogue')?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return (
    <div className={`site-layout${['/bag', '/checkout', '/order-success'].includes(pathname) ? ` bag-layout${pathname === '/order-success' ? ' success-layout' : ''}` : ''}`}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header />
      <div className="cart-announcement" role="status" aria-live="polite">
        {feedback?.success && <div className={`cart-notice${fadingFeedback === feedback ? ' cart-notice-fading' : ''}`}><span>{feedback.message}</span><button className="text-button" onClick={() => dispatch({ type: 'CLEAR_FEEDBACK' })}>Dismiss</button></div>}
      </div>
      <main id="main-content" tabIndex={-1} className={`container page-content${pathname === '/' ? ' storefront' : ''}`}><Outlet /></main>
      <Footer />
    </div>
  )
}
