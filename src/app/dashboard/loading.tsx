export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Memuat" className="animate-pulse space-y-5">
      <div className="h-8 w-48 rounded bg-sunken" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-24 rounded-lg bg-sunken" />
        <div className="h-24 rounded-lg bg-sunken" />
      </div>
      <div className="h-20 rounded-lg bg-sunken" />
      <div className="h-20 rounded-lg bg-sunken" />
      <div className="h-20 rounded-lg bg-sunken" />
    </div>
  );
}
