import { createRoute } from '@tanstack/react-router'
import { StreamPage } from '../features/stream/StreamPage'
import { rootRoute } from './root'

export const fluxRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/flux',
  component: StreamPage,
})
