import React, { Suspense, lazy } from 'react';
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
 * highlight.js and KaTeX, which nothing else needs and which every visitor
 * was previously downloading just to read the front page.
 */
const Blog = lazy(() => import('./Blog.tsx'));
const BlogPost = lazy(() => import('./components/BlogPost.tsx'));
const Blessed = lazy(() => import('./components/Blessed.tsx'));
const GradientDescentTool = lazy(() => import('./components/GradientDescentTool.tsx'));
const Boids = lazy(() => import('./components/Boids.tsx'));
const PixelCam = lazy(() => import('./components/PixelCam.tsx'));
const FogOfWar = lazy(() => import('./components/FogOfWar.tsx'));
const TicTacToeRL = lazy(() => import('./components/TicTacToeRL.tsx'));
const RagPipeline = lazy(() => import('./components/RagPipeline.tsx'));
const PlayTheAir = lazy(() => import('./components/PlayTheAir.tsx'));

const page = (element: React.ReactNode) => (
  <Suspense fallback={<RouteLoading />}>{element}</Suspense>
);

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
    element: page(<Blog />),
  },
  {
    path: "/blog/:slug",
    element: page(<BlogPost />),
  },
  {
    path: "/blessed",
    element: page(<Blessed />),
  },
  {
    path: "/gradient-descent",
    element: page(<GradientDescentTool />),
  },
  {
    path: "/boids",
    element: page(<Boids />),
  },
  {
    path: "/pixel-cam",
    element: page(<PixelCam />),
  },
  {
    path: "/fog-of-war",
    element: page(<FogOfWar />),
  },
  {
    path: "/tictactoe-rl",
    element: page(<TicTacToeRL />),
  },
  {
    path: "/rag-pipeline",
    element: page(<RagPipeline />),
  },
  {
    path: "/play-the-air",
    element: page(<PlayTheAir />),
  },
]));

const tree = (
  <React.StrictMode>
    <RouterProvider router={router} />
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
