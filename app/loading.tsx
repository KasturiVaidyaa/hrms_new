// Shown immediately while a route loads (in dev the first visit to a page compiles it),
// so a click on a link never looks like it did nothing.
export default function Loading() {
  return (
    <div className="fixed inset-x-0 top-0 z-[100]" role="status" aria-label="Loading page">
      <div className="h-1 w-full overflow-hidden bg-brand-100">
        <div className="h-full w-1/3 bg-brand-600 animate-[loadingBar_1.1s_ease-in-out_infinite]" />
      </div>
    </div>
  );
}
