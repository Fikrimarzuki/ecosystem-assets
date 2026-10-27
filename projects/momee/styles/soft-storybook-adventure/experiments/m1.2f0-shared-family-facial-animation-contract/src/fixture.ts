import type { Clip, Beat } from './facial.ts'
// The original short and long E4 fixtures, with E6's single fifth-beat accent.
const short: Beat[] = [{start:300,end:445}, {start:620,end:805}]
const long: Beat[] = [
  {start:300,end:455}, {start:625,end:745}, {start:940,end:1140},
  {start:1275,end:1415}, {start:1780,end:1950,emphasis:true}, {start:2145,end:2275}
]
export const clips = {
  short:{duration:1400,beats:short,blink:'none'},
  long:{duration:2900,beats:long,blink:'none'},
  combined:{duration:2900,beats:long,blink:'auto'},
  blink:{duration:950,beats:[],blink:'single'},
  auto:{duration:Infinity,beats:[],blink:'auto'}
} satisfies Record<string, Clip>
