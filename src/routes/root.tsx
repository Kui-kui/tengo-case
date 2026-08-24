import { createRootRoute, Link, Outlet } from '@tanstack/react-router'
import './root.css'

export const rootRoute = createRootRoute({
  component: RootLayout,
})

function RootLayout() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <Link to="/flux" className="app-header__brand">
          Tengo
        </Link>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}
