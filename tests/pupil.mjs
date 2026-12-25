// Plays the lessons the way a careful beginner would. Used by lessons.mjs, and in the browser by learn.py.
import { Hands } from '../js/coach.js';
/** a tidy pupil: walks up, presses one button at a time for three frames */
export function pupil(q) {
  let n = 0,
    hands = null,
    track = null;
  const tap = (b, every = 40) => (n++ % every < 3 ? b : {});
  return (l) => {
    const F = l.F,
      [p, o] = F.p,
      d = Math.abs(o.x - p.x),
      f = p.face,
      inn = (r, b) => (d > r ? { x: f } : tap(b)),
      g = l.goal;
    switch (l.i) {
      case 0:
        return [{ x: f }, { x: -f }, tap({ y: 1 }, 60)][l.g];
      case 1:
      case 4: {
        const k = q.goals.findIndex((_, i) => l.c[i] < 1),
          i = l.i === 1 ? { [q.goals[k].m]: 1 } : { s1: { sp: 1 }, s2: { sp: 1, x: f }, s3: { sp: 1, y: -1 } }[q.goals[k].m];
        return p.free && o.free ? inn(1.15, i) : {};
      }
      case 2:
        return l.g === 1 ? { x: -f, y: -1 } : { x: -f };
      case 3:
        if (l.g === 0) return inn(1, { th: 1 });
        return F.events.some((e) => e.type === 'grab') ? { th: 1 } : {};
      case 7:
        return p.free ? inn(1.15, l.g ? { su: 1 } : { hp: 1 }) : {};
      case 9:
        return { x: -f, wi: p.state === 'guard' && n++ % 9 === 8 ? 1 : 0 };
      case 10:
        return F.proj.length && p.free ? { wi: 1 } : {};
      case 11:
        return inn(1, { th: 1 });
      case 12:
        if (l.g === 0) return o.state === 'attack' && o.f > 13 && p.free ? tap({ hp: 1 }, 9) : { x: -f };
        return o.state === 'attack' && o.f > 6 ? tap({ lk: 1 }, 9) : d > 1.15 ? { x: f } : {};
      default:
        if (l.track !== track) {
          track = l.track;
          hands = new Hands(F, q.seq, 2);
        }
        return !hands.i && d > 1.3 ? { x: f } : hands.next(track.i);
    }
  };
}
