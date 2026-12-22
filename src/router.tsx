import { createBrowserRouter } from 'react-router'
import { Home } from './pages/Home'
import { Layout } from './pages/Layout'
import { NotFound } from './pages/NotFound'
import { ProjectPage } from './pages/ProjectPage'

// A fresh page load has no history key, so the router would file it under
// "default" and apply another page's saved scroll position to it. A key of its
// own avoids that; refresh and back/forward keep the key, so they still restore.
if (!window.history.state?.key) {
  window.history.replaceState({ ...window.history.state, key: Math.random().toString(36).slice(2, 10) }, '')
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'work/:slug', element: <ProjectPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])
