// Quick check: the example founder must get a KILL verdict with 3 reasons.
// Run: npm run check:example
import { makeExample } from '../src/lib/example';
import { getVerdict, getPlanVsReality } from '../src/lib/verdict';
import { StateSchema } from '../src/lib/schema';

const state = makeExample();
StateSchema.parse(state);
const v = getVerdict(state);
console.log(JSON.stringify({ verdict: v.verdict, effort: v.effort, proof: v.proof, reasons: v.reasons, criteria: v.criteriaStatus }, null, 2));
console.log('Plan vs reality:', getPlanVsReality(state).emergentShare + '% emergent');
if (v.verdict !== 'KILL') throw new Error(`Expected KILL, got ${v.verdict}`);
if (v.reasons.length !== 3) throw new Error(`Expected 3 reasons, got ${v.reasons.length}`);
console.log('OK: example founder gets KILL with 3 reasons');
