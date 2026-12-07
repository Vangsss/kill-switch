// One place for the course theory texts: tags, info buttons, the landing page and the MCP server all read this.
import type { Tag, Adopter, ModelTag } from './types';

export interface Theory {
  id: 'rumelt' | 'mintzberg' | 'forces' | 'rogers';
  name: string;
  short: string;
  author: string;
  inApp: string;
  explain: string;
  where: string;
}

export const THEORIES: Record<Theory['id'], Theory> = {
  rumelt: {
    id: 'rumelt',
    name: 'Rumelt',
    short: 'Good vs bad strategy',
    author: 'Richard Rumelt',
    inApp: 'Setup rejects a plan that is only a goal. You need a diagnosis, a guiding policy and three coherent actions.',
    explain:
      'Rumelt says good strategy has a kernel: a diagnosis of the real problem, a guiding policy for how you will win, and coherent actions that carry it out. Bad strategy is a goal dressed up as a plan, like "grow" or "be the best".',
    where: 'Setup step 2, and the strategy actions you link build work to.',
  },
  mintzberg: {
    id: 'mintzberg',
    name: 'Mintzberg',
    short: 'Deliberate vs emergent strategy',
    author: 'Henry Mintzberg',
    inApp: 'Plan vs Reality compares the actions you planned with where your hours really went.',
    explain:
      'Mintzberg separates deliberate strategy (what you planned) from emergent strategy (what actually happened). Some emergence is healthy learning; a lot of it, unnoticed, means you are drifting.',
    where: 'Insights: Plan vs Reality.',
  },
  forces: {
    id: 'forces',
    name: 'Five Forces + PESTEL',
    short: 'Where the market pressure is',
    author: 'Michael Porter, PESTEL',
    inApp: 'Every market signal is tagged with a force or factor, and the force map shows where the pressure sits.',
    explain:
      "Porter's Five Forces look at the industry: rivalry, new entrants, substitutes, buyer power and supplier power. PESTEL looks at the wider world: political, economic, social, technological, environmental and legal factors. Together they say where the market pushes back.",
    where: 'Log market signal (the tag grid), and Insights: Force map.',
  },
  rogers: {
    id: 'rogers',
    name: 'Rogers',
    short: 'Diffusion of innovations',
    author: 'Everett Rogers',
    inApp: 'Signals from people are tagged by adopter group, and the verdict checks that early adopters actually want it.',
    explain:
      'Rogers showed that new products spread through innovators, early adopters, the early majority, the late majority and laggards. If innovators and early adopters do not want it, the majority never will.',
    where: 'Log market signal (adopter group), the verdict rules, and Insights: Adoption.',
  },
};

export const THEORY_LIST: Theory[] = [THEORIES.rumelt, THEORIES.mintzberg, THEORIES.forces, THEORIES.rogers];

/** Map a coach model tag to its theory. */
export function theoryForModelTag(tag: ModelTag): Theory {
  if (tag === 'Rumelt') return THEORIES.rumelt;
  if (tag === 'Mintzberg') return THEORIES.mintzberg;
  if (tag === 'Rogers') return THEORIES.rogers;
  return THEORIES.forces;
}

export const TAG_INFO: Record<Tag, { label: string; hint: string; group: 'Five Forces' | 'PESTEL' }> = {
  rivalry: { label: 'Rivalry', hint: 'A competitor moved or already does this', group: 'Five Forces' },
  new_entrants: { label: 'New entrants', hint: 'Someone new could easily copy you', group: 'Five Forces' },
  substitutes: { label: 'Substitutes', hint: 'People solve it another way already', group: 'Five Forces' },
  buyer_power: { label: 'Buyer power', hint: 'What users say, want or will pay', group: 'Five Forces' },
  supplier_power: { label: 'Supplier power', hint: 'APIs, platforms or partners you depend on', group: 'Five Forces' },
  political: { label: 'Political', hint: 'Rules from schools, cities or governments', group: 'PESTEL' },
  economic: { label: 'Economic', hint: 'Money, prices, budgets, costs', group: 'PESTEL' },
  social: { label: 'Social', hint: 'Habits, culture, what people trust', group: 'PESTEL' },
  technological: { label: 'Technological', hint: 'A new tool or tech changes the game', group: 'PESTEL' },
  environmental: { label: 'Environmental', hint: 'Climate, waste, physical limits', group: 'PESTEL' },
  legal: { label: 'Legal', hint: 'Privacy, licences, terms of service', group: 'PESTEL' },
};

export const ADOPTER_INFO: Record<Adopter, { label: string; hint: string }> = {
  innovator: { label: 'Innovator', hint: 'Tries anything new, first in line' },
  early_adopter: { label: 'Early adopter', hint: 'Has the problem now and wants a fix' },
  early_majority: { label: 'Early majority', hint: 'Waits until it clearly works' },
  late_majority: { label: 'Late majority', hint: 'Joins when everyone else has' },
  laggard: { label: 'Laggard', hint: 'Avoids change as long as possible' },
};

/** For the MCP explain_model tool: find a theory by a loose name. */
export function findTheory(name: string): Theory | null {
  const n = name.toLowerCase();
  if (n.includes('rumelt') || n.includes('good') || n.includes('bad strategy')) return THEORIES.rumelt;
  if (n.includes('mintzberg') || n.includes('emergent') || n.includes('deliberate')) return THEORIES.mintzberg;
  if (n.includes('porter') || n.includes('force') || n.includes('pestel') || n.includes('pest')) return THEORIES.forces;
  if (n.includes('rogers') || n.includes('diffusion') || n.includes('adopter')) return THEORIES.rogers;
  return null;
}
