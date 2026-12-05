const SUGGESTIONS = [
  'Me siento ansioso por mi futuro',
  'Estoy pasando por un momento de duelo',
  'Me cuesta perdonar a alguien',
  'Quiero fortalecer mi fe',
];

interface EmptyStateProps {
  onSelect: (text: string) => void;
  disabled?: boolean;
}

export function EmptyState({ onSelect, disabled }: EmptyStateProps) {
  return (
    <div className="mx-auto flex min-h-full max-w-3xl flex-col justify-center px-5 py-10 md:items-center md:px-8 md:text-center">
      <span aria-hidden="true" className="mb-5 h-px w-12 bg-amber-400/50" />

      <h2 className="font-reading text-[28px] font-semibold leading-snug text-slate-50 md:text-4xl">
        ¿Qué llevas en el corazón hoy?
      </h2>
      <p className="mt-3 text-base leading-relaxed text-slate-400 md:max-w-xl md:text-lg">
        Cuéntame tu situación y buscaré pasajes de las escrituras que puedan iluminarla, junto con un consejo práctico.
      </p>

      <ul className="mt-8 grid w-full gap-2 md:grid-cols-2 md:gap-3 md:text-left">
        {SUGGESTIONS.map((text) => (
          <li key={text}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onSelect(text)}
              className="flex min-h-12 w-full items-center rounded-xl border border-slate-800/80 bg-slate-900/60 px-4 py-3 text-left text-base text-slate-200 transition hover:border-blue-700/60 hover:bg-slate-900 active:bg-slate-800 disabled:opacity-50 md:min-h-14"
            >
              {text}
            </button>
          </li>
        ))}
      </ul>

      <p className="mt-8 text-sm leading-relaxed text-slate-400 md:max-w-xl">
        Es una herramienta de estudio y reflexión: no reemplaza a tu obispo ni a un profesional. Evita escribir datos
        personales como nombres o direcciones.
      </p>
    </div>
  );
}