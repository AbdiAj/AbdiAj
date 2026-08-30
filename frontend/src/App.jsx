import { Suspense, lazy, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Toasts } from './components/Toasts'
import { useI18n } from './i18n'
import Home from './pages/Home'

// Route-level code splitting: the homepage ships in the first bundle, the rest
// arrives on demand.
const Shop = lazy(() => import('./pages/Shop'))
const ProductDetail = lazy(() => import('./pages/ProductDetail'))
const Cart = lazy(() => import('./pages/Cart'))
const Checkout = lazy(() => import('./pages/Checkout'))
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation'))
const Favorites = lazy(() => import('./pages/Favorites'))
const StaticPage = lazy(() => import('./pages/StaticPage'))
const NotFound = lazy(() => import('./pages/NotFound'))
const Account = lazy(() => import('./pages/Account'))
const SignInRoute = lazy(() =>
  import('./pages/Account').then((module) => ({ default: () => <module.SignIn mode="login" /> })),
)
const RegisterRoute = lazy(() =>
  import('./pages/Account').then((module) => ({ default: () => <module.SignIn mode="register" /> })),
)
const JournalListRoute = lazy(() =>
  import('./pages/Journal').then((module) => ({ default: module.JournalList })),
)
const JournalPostRoute = lazy(() =>
  import('./pages/Journal').then((module) => ({ default: module.JournalPost })),
)

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [pathname])
  return null
}

function RouteFallback() {
  return <div className="route-fallback" aria-hidden="true" />
}

export default function App() {
  const { t } = useI18n()
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  return (
    <>
      <a className="skip-link" href="#main">
        {t('nav.skipToContent')}
      </a>
      <ScrollToTop />
      <Header transparent={isHome} />
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:slug" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order/:orderNumber" element={<OrderConfirmation />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/account" element={<Account />} />
            <Route path="/account/sign-in" element={<SignInRoute />} />
            <Route path="/account/register" element={<RegisterRoute />} />
            <Route path="/journal" element={<JournalListRoute />} />
            <Route path="/journal/:slug" element={<JournalPostRoute />} />
            <Route path="/contact" element={<StaticPage slug="contact" />} />
            <Route path="/page/:slug" element={<StaticPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <Toasts />
    </>
  )
}
