export default function Pagination({ offset, total, onChange }: {
  offset: number; total: number; onChange: (offset: number) => void;
}) {
  return <div className="pagination">
    <button disabled={offset === 0} onClick={() => onChange(Math.max(0, offset - 10))}>Previous</button>
    <span>{total ? offset + 1 : 0}–{Math.min(offset + 10, total)} of {total}</span>
    <button disabled={offset + 10 >= total} onClick={() => onChange(offset + 10)}>Next</button>
  </div>;
}
