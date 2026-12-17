import { Outlet } from 'react-router'
import Header from './Header.jsx'
import Footer from './Footer.jsx'

function Layout() {
  return (
    <div className="site-layout">
      <Header />
      <main className="container page-content">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default Layout
