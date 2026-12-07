/** Shown when a page's code fails to load, usually offline or after a deploy. */
const RouteError = () => (
  <main className="min-h-screen min-h-dvh bg-bone text-ink flex flex-col items-center justify-center gap-4 px-6 text-center">
    <h1 className="font-display text-3xl sm:text-4xl font-medium">This page didn't load.</h1>
    <p className="max-w-sm text-inkmuted leading-relaxed">
      You may be offline, or the site changed since you opened it. Reloading usually fixes it.
    </p>
    <button
      type="button"
      onClick={() => window.location.reload()}
      className="mt-2 font-mono text-sm px-5 py-3 border border-ink bg-ink text-bone hover:bg-accent hover:border-accent transition-colors"
    >
      reload
    </button>
  </main>
);

export default RouteError;
