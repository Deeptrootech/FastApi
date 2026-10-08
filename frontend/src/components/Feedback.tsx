export function ErrorMessage({ message }: { message: string }) {
  return message ? <p className="error banner" role="alert">{message}</p> : null;
}
export function Loading() {
  return <div role="status" className="loading-state"><span className="spinner" /><span>Loading your workspace…</span><div className="skeleton" /><div className="skeleton" /><div className="skeleton" /></div>;
}
