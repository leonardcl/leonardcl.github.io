import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouteObject, RouterProvider, createBrowserRouter } from 'react-router-dom';

import App from './App.tsx';
import NotFoundPage from './NotFoundPage.tsx';
import RewardSignal from './components/v2/RewardSignal.tsx';
import RouteLoading from './components/v2/RouteLoading.tsx';
import RouteError from './components/v2/RouteError.tsx';
import './index.css';

/**
 * The homepage stays eager — it's the landing page, and a flash of a loader
 * there would cost more than the bytes saved. Everything else splits out:
 * the playgrounds are self-contained, and the article route pulls in
 * highlight.js and KaTeX, which nothing else needs. Routes load through the
 * router's `lazy`, so a link click keeps the old page up until the new one's
 * code is here, and the view transition cross-fades real page to real page.
 */
const lazyPage = (load: () => Promise<{ default: React.ComponentType }>) => () =>
  load().then((m) => ({ Component: m.default }));

// A page whose code fails to download (offline, or a deploy in between)
// gets a plain message and a reload button, not the router's developer page.
const withErrors = (routes: RouteObject[]) =>
  routes.map((r) => (r.errorElement ? r : { ...r, errorElement: <RouteError /> }));

const router = createBrowserRouter(withErrors([
  {
    path: "/*",
    element: <App />,
    errorElement: <NotFoundPage />,
  },
  {
    path: "/blog",
    lazy: lazyPage(() => import('./Blog.tsx')),
  },
  {
    path: "/blog/:slug",
    lazy: lazyPage(() => import('./components/BlogPost.tsx')),
  },
  {
    path: "/blessed",
    lazy: lazyPage(() => import('./components/Blessed.tsx')),
  },
  {
    path: "/gradient-descent",
    lazy: lazyPage(() => import('./components/GradientDescentTool.tsx')),
  },
  {
    path: "/boids",
    lazy: lazyPage(() => import('./components/Boids.tsx')),
  },
  {
    path: "/pixel-cam",
    lazy: lazyPage(() => import('./components/PixelCam.tsx')),
  },
  {
    path: "/fog-of-war",
    lazy: lazyPage(() => import('./components/FogOfWar.tsx')),
  },
  {
    path: "/tictactoe-rl",
    lazy: lazyPage(() => import('./components/TicTacToeRL.tsx')),
  },
  {
    path: "/rag-pipeline",
    lazy: lazyPage(() => import('./components/RagPipeline.tsx')),
  },
  {
    path: "/play-the-air",
    lazy: lazyPage(() => import('./components/PlayTheAir.tsx')),
  },
]));

const tree = (
  <React.StrictMode>
    <RouterProvider router={router} fallbackElement={<RouteLoading />} />
    {/* Mounted once, globally — listens on every page for the reward signal. */}
    <RewardSignal />
  </React.StrictMode>
);

// The home page ships pre-rendered HTML (scripts/prerender.mjs): hydrate it.
// Any other path renders fresh, replacing that HTML if a 404 redirect served it.
const container = document.getElementById('root')!;
// Tells the index.html failsafe that the app is running (it keeps the reveal styles).
document.documentElement.setAttribute('data-app', '');
if (container.hasChildNodes() && window.location.pathname === '/') {
  ReactDOM.hydrateRoot(container, tree);
} else {
  ReactDOM.createRoot(container).render(tree);
}
