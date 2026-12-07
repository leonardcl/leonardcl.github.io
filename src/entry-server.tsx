import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import App from "./App";

/**
 * The home page as HTML. scripts/prerender.mjs writes it into dist/index.html,
 * so the page reads with JavaScript off and paints before the bundle runs;
 * main.tsx then hydrates it.
 */
export const render = () =>
  renderToString(
    <StaticRouter location="/">
      <App />
    </StaticRouter>
  );
