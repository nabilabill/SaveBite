export default function Badge({ children }) {
  return (
    <span className="rounded-full bg-mint px-3 py-1 text-xs font-semibold text-brand-dark">{children}</span>
  );
}