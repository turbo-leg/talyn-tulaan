// The studio's own four seconds before the home page: one star, the blow, the word. Once in a visit, and any button passes it.
// A browser gives no sound before somebody has touched the page, and this picture is nothing without it: then the star waits for a button.
const CSS = `#tng{position:fixed;inset:0;z-index:90;background:#000;opacity:1;transition:opacity .45s;cursor:pointer}
#tng.off{opacity:0;pointer-events:none}#tng video{width:100%;height:100%;object-fit:contain;display:block}
#tng p{position:absolute;left:0;right:0;bottom:12vh;margin:0;text-align:center;font:600 clamp(16px,2.2vh,24px)/1.3 var(--txt,sans-serif);letter-spacing:.06em;color:#e9dcc0;opacity:0;transition:opacity .5s}
#tng.wait p{opacity:.85;animation:tng 2.4s ease-in-out infinite}
#tng i{position:absolute;left:50%;top:50%;width:14px;height:14px;margin:-7px;border-radius:50%;background:#fff3d6;box-shadow:0 0 14px 5px #ffbf5a,0 0 60px 14px #ff9a2e55;opacity:0;transition:opacity .4s}
#tng.wait i{opacity:1;animation:tng 2.4s ease-in-out infinite}@keyframes tng{50%{opacity:.45}}`;
const seen = () => {
  try {
    return sessionStorage.getItem('tt.tenger');
  } catch {
    return '';
  }
};
const pressed = () => {
  try {
    return [...navigator.getGamepads()].some((p) => p?.buttons.some((b) => b.pressed));
  } catch {
    return false;
  }
};
export class Tenger {
  /** fetch it while the game is loading */
  constructor(on = true) {
    const want = /[?&]intro\b/.test(location.search);
    if (!want && (navigator.webdriver || seen() || matchMedia('(prefers-reduced-motion:reduce)').matches)) return;
    const v = (this.v = document.createElement('video'));
    Object.assign(v, { playsInline: true, preload: 'auto', muted: !on, volume: on ? 0.9 : 0 });
    v.src = `assets/intro/tenger.${v.canPlayType('video/webm; codecs="vp9,opus"') ? 'webm' : 'mp4'}`;
    v.onerror = () => ((this.bad = true), this.end?.());
    v.load();
  }
  /** resolves when the home page may come. word: what to say when it needs a button */
  play(word) {
    const v = this.v;
    if (!v || this.bad) return Promise.resolve();
    return new Promise((res) => {
      const d = document.createElement('div');
      d.id = 'tng';
      d.append(Object.assign(document.createElement('style'), { textContent: CSS }), v, document.createElement('i'));
      d.append(Object.assign(document.createElement('p'), { textContent: word }));
      document.body.append(d);
      let on = false, // the picture runs
        t0 = 0,
        held = pressed(),
        over = false;
      const end = (this.end = () => {
        if (over) return;
        over = true;
        clearInterval(pads);
        clearTimeout(late);
        for (const k of ['keydown', 'pointerdown']) removeEventListener(k, press, true);
        try {
          sessionStorage.setItem('tt.tenger', '1');
        } catch {}
        d.classList.add('off');
        setTimeout(() => (v.pause(), d.remove()), 500);
        res();
      });
      const run = () =>
        v.play().then(
          () => ((on = true), (t0 = performance.now()), d.classList.remove('wait'), clearTimeout(late)),
          (e) => (e.name === 'NotAllowedError' ? (clearTimeout(late), d.classList.add('wait')) : end()),
        );
      const go = () => (on ? performance.now() - t0 > 350 && end() : d.classList.contains('wait') && run());
      const press = (e) => {
        if (e.repeat || ['F5', 'F11', 'F12', 'Tab', 'Alt', 'Control', 'Meta', 'Shift'].includes(e.key)) return;
        e.stopImmediatePropagation(); // the home page must not take the same press for a choice
        go();
      };
      for (const k of ['keydown', 'pointerdown']) addEventListener(k, press, true);
      const pads = setInterval(() => {
        const p = pressed();
        if (!p && held && this.want) ((this.want = false), go()); // when it is let go, so that the home page does not see it
        if (p && !held) this.want = true;
        held = p;
      }, 30);
      const late = setTimeout(end, 3500); // a slow line: the game does not wait for a logo
      v.onended = end;
      run();
    });
  }
}
