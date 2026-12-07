import { CSSProperties, ReactNode, useContext, useState } from "react";
import { UNSAFE_ViewTransitionContext as ViewTransitionContext, useLocation } from "react-router-dom";

/**
 * True while a view transition is carrying the page to `path`. Read from the
 * router's context directly (not useViewTransitionState), so it is simply
 * false under the server's StaticRouter and only matches the arriving side.
 */
export const useArrivingAt = (path: string) => {
  const vt = useContext(ViewTransitionContext);
  return vt.isTransitioning && vt.nextLocation.pathname === path;
};

/**
 * A demo page's H1. Opened from its Playground tile, it is that tile's title
 * growing into place (a shared view-transition element named "page-title"),
 * so it skips its own rise; opened directly, it rises as before.
 */
const PageTitle = ({ className = "", style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) => {
  const arriving = useArrivingAt(useLocation().pathname);
  const [skipRise] = useState(arriving); // decided once, at mount
  return (
    <h1
      className={`${className} ${skipRise ? "" : "rise-blur"}`}
      style={{ ...style, viewTransitionName: arriving ? "page-title" : undefined }}
    >
      {children}
    </h1>
  );
};

export default PageTitle;
