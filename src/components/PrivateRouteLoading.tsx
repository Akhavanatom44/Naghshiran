export default function PrivateRouteLoading() {
  return (
    <main className="dk-page" aria-busy="true" aria-live="polite">
      <div className="nq-wrap nq-main">
        <div className="ld"><span className="ld-ring" aria-hidden="true" /><p>در حال بارگذاری ...</p></div>
        <div className="ld-skel" aria-hidden="true"><i /><i /><i /><i /></div>
      </div>
    </main>
  );
}
