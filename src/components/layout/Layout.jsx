import { Outlet, useLocation } from 'react-router'
import { useEffect } from 'react'
import Header from './Header.jsx'
import Footer from './Footer.jsx'

export default function Layout() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash === '#catalogue') document.getElementById('catalogue')?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return (
    <div className="site-layout">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header />
      <main id="main-content" className={`container page-content${pathname === '/' ? ' storefront' : ''}`}><Outlet /></main>
      <Footer />
    </div>
  )
}
