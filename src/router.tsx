import { createRouter } from '@tanstack/react-router'
import { fluxRoute } from './routes/flux'
import { indexRoute } from './routes/index'
import { rootRoute } from './routes/root'

const routeTree = rootRoute.addChildren([indexRoute, fluxRoute])

export const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
