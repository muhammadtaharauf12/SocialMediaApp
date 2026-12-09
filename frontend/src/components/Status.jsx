export default function Status({ loading, error, onRetry, children }) {
  if (loading) return <p className="p-2 text-[12px] text-[#6f7075]">Loading…</p>;
  if (error)
    return (
      <p className="p-2 text-[12px] text-[#b3261e]">
        {error}{" "}
        {onRetry && <button onClick={onRetry} className="underline">Try again</button>}
      </p>
    );
  return children;
}