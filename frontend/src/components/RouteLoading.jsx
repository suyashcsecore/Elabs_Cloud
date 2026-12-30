export default function RouteLoading({ children = 'Loading page…', minHeight }) {
  return (
    <div role="status" className="elabs-loading" style={minHeight ? { minHeight } : undefined}>
      <span className="elabs-loading__ring" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
