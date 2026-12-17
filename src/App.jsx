import { Route, Routes } from 'react-router'
import Layout from './components/layout/Layout.jsx'
import Home from './pages/Home.jsx'
import Bag from './pages/Bag.jsx'
import Coupons from './pages/Coupons.jsx'
import Checkout from './pages/Checkout.jsx'
import OrderSuccess from './pages/OrderSuccess.jsx'
import './App.css'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="bag" element={<Bag />} />
        <Route path="coupons" element={<Coupons />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="order-success" element={<OrderSuccess />} />
      </Route>
    </Routes>
  )
}

export default App
