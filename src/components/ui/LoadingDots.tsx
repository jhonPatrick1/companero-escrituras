export function LoadingDots({ label = 'Buscando en las escrituras…' }: { label?: string }) {
  return (
    <div
      role="status"
      className="inline-flex items-center gap-3 rounded-2xl rounded-bl-md border border-slate-800/80 bg-slate-900 px-4 py-3 text-slate-400 shadow-lg shadow-black/20"
    >
      <span className="flex gap-1" aria-hidden="true">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            style={{ animationDelay: `${delay}ms` }}
            className="h-2 w-2 animate-bounce rounded-full bg-blue-400/70 motion-reduce:animate-none"
          />
        ))}
      </span>
      <span className="text-[15px]">{label}</span>
    </div>
  );
}