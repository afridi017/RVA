import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'

export function Layout() {
  const { pathname } = useLocation()

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <div key={pathname} className="page">
          <Outlet />
        </div>
      </main>
      <Footer />
      <ScrollRestoration />
    </>
  )
}
