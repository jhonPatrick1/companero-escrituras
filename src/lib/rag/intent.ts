export interface Intent {
  /** Texto que se añade a la consulta para sesgar la búsqueda hacia consuelo y esperanza. */
  retrievalHint: string;
  /** Indicación para el LLM sobre qué priorizar. */
  promptNote: string;
}

interface Rule {
  test: RegExp; // se aplica sobre texto sin tildes y en minúsculas
  hint: string;
  note: string;
}

const RULES: Rule[] = [
  {
    test: /\b(culp|pecad|arrepent|remordim|verguenz|no merezco|me equivoque|les? falle|no me perdono|perdonarme)/,
    hint: 'la misericordia de Dios, el Salvador perdona y limpia, arrepentimiento que trae esperanza y paz por medio de la Expiación de Jesucristo',
    note: 'La persona expresa culpa o arrepentimiento: ofrécele esperanza en la misericordia y el perdón por medio de la Expiación, sin condenarla ni avergonzarla.',
  },
  {
    test: /\b(enferm|diagnostic|cancer|cirugia|operacion|hospital|dolor|sufr|salud|discapacid|tratamiento|quimioterapia)/,
    hint: 'Jesucristo comprende nuestros dolores y enfermedades, consuelo y fortaleza en la aflicción, el Señor sostiene y fortalece, esperanza',
    note: 'La persona menciona enfermedad o sufrimiento: prioriza consuelo, fortaleza y la comprensión de Jesucristo. Nunca sugieras que la enfermedad es un castigo.',
  },
  {
    test: /\b(ansied|angusti|depres|tristez|desesper|miedo|temor|soledad|duelo|fallec|murio|perdida|llor|abrum|estres|desanim|agobi|sin esperanza|no puedo mas)/,
    hint: 'paz y consuelo en Cristo, esperanza, el Señor fortalece a los afligidos y consuela a los que lloran, no temas',
    note: 'La persona expresa angustia emocional: prioriza paz, consuelo y esperanza en Cristo.',
  },
];

const strip = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function detectIntent(text: string): Intent | null {
  const t = strip(text);
  const matched = RULES.filter((r) => r.test.test(t));
  if (matched.length === 0) return null;
  return {
    retrievalHint: matched.map((r) => r.hint).join('. '),
    promptNote: matched.map((r) => r.note).join(' '),
  };
}