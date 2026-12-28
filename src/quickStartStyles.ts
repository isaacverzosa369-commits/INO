export const quickStartCss = `
/* The site reserves 96px for the fixed navigation. Put that space inside the
   light section so the preceding dark panel doesn't show behind the header. */
.download-site main #guide {padding-top:116px;scroll-margin-top:-96px}
.quick-film {
  display:grid;
  grid-template-areas:"phone intro" "phone controls" "phone chapters";
  grid-template-columns:minmax(0,380px) minmax(0,530px);
  grid-template-rows:auto min-content auto;
  align-items:center;
  justify-content:center;
  column-gap:clamp(40px,4vw,76px);
  margin-bottom:clamp(72px,9vw,140px);
}
.quick-intro {grid-area:intro;align-self:end}
.quick-intro>span {font-size:11px;font-weight:600;letter-spacing:.13em;color:var(--mist)}
.download-site .quick-intro h2 {margin:12px 0 14px;font-size:clamp(40px,4vw,60px);letter-spacing:-.055em}
.quick-intro p {font-size:clamp(16px,1.35vw,19px);line-height:1.5;max-width:28em;color:var(--mist)}
.quick-phone {
  grid-area:phone;
  position:relative;
  justify-self:center;
  width:min(100%,clamp(252px,35svh,350px));
  border-radius:16% / 7.5%;
  padding:3px;
  background:linear-gradient(115deg,#353535,#c8c8c8 17%,#484848 35%,#101010 52%,#a4a4a4 79%,#343434);
  box-shadow:0 40px 46px -29px #1f1b1655,0 16px 24px -16px #0003,inset 0 0 0 1px #0005;
}
.quick-phone::before,.quick-phone::after {content:"";position:absolute;background:linear-gradient(90deg,#666,#222);border-radius:2px;width:3px}
.quick-phone::before {left:-2px;top:23%;height:16%;background:linear-gradient(#444 44%,transparent 44% 56%,#444 56%)}
.quick-phone::after {right:-2px;top:27%;height:11%}
.quick-display {position:relative;overflow:hidden;border:clamp(6px,.8svh,9px) solid #0b0b0b;border-radius:inherit;background:#fafaf8;container-type:inline-size}
.quick-display::after {content:"";display:block;width:36%;height:1.25cqw;border-radius:50px;margin:2cqw auto 2.2cqw;background:#161616}
.quick-status {display:flex;align-items:center;gap:1cqw;padding:0 7% 0 10%;height:12.2cqw;font-size:4.1cqw;color:#101010}
.quick-status b {margin-right:auto;letter-spacing:-.04em}
.quick-status i {position:absolute;left:50%;transform:translateX(-50%);width:29%;height:8cqw;border-radius:50px;background:#070707}
.quick-status i::after {content:"";position:absolute;right:6%;top:25%;width:4cqw;height:4cqw;border-radius:50%;background:radial-gradient(circle at 65% 35%,#373653,#0c0e15 50%,#171717)}
.quick-display video {display:block;aspect-ratio:624/1352;width:100%;cursor:pointer}
.quick-display video::cue {font:500 14px "DM Sans",sans-serif;background:#151515eb;color:#fff}
.download-site .quick-overlay {position:absolute;inset:0;margin:auto;width:66px;height:66px;border-radius:50%;border:1px solid #fff6;background:#161616eb;color:white;display:grid;place-content:center;font-size:12px;box-shadow:0 6px 22px #0003}
.quick-controls {grid-area:controls;display:flex;align-items:center;gap:12px;margin:22px 0;font-size:13px;font-variant-numeric:tabular-nums}
.quick-controls button {border:none;display:flex;align-items:center;justify-content:center;background:transparent;border-radius:50%;width:40px;height:40px;flex-shrink:0;padding:0}
.quick-controls button:first-child,.quick-controls button[aria-pressed=true] {background:var(--ink);color:white}
.quick-controls button:last-child {width:100px;gap:7px;background:var(--surface-raised);border-radius:24px;font-weight:500}
.quick-controls input {flex:1;width:0;min-width:0;height:32px;margin:0;accent-color:var(--ink);cursor:pointer}
.quick-controls input::-webkit-slider-runnable-track {height:4px;border-radius:8px;background:linear-gradient(to right,#171717 var(--elapsed),#deded8 var(--elapsed))}
.quick-controls input::-webkit-slider-thumb {margin-top:-6px}
.quick-controls input:focus-visible {outline:2px solid var(--ink);outline-offset:2px}
.quick-chapters {grid-area:chapters;align-self:start;display:grid;gap:10px}
.quick-chapters button {
  display:flex;align-items:center;gap:15px;
  padding:13px 22px 13px 14px;
  border:1px solid #eaeae5;border-radius:21px;background:white;
  font-size:clamp(15px,1.3vw,18px);text-align:left;letter-spacing:-.02em;
  transition:border-color .25s,transform .25s,box-shadow .25s;
}
.quick-chapters span {display:grid;place-items:center;background:var(--surface);width:40px;height:40px;flex:none;border-radius:14px;transition:background .25s,color .25s}
.quick-chapters small {margin-left:auto;font-size:13px;color:var(--mist);font-variant-numeric:tabular-nums}
.quick-chapters details {font-size:12px;color:var(--mist);line-height:1.6}
.quick-chapters summary {cursor:pointer;width:fit-content;padding:5px 0}
.download-site .quick-chapters a {text-decoration:underline}
.quick-chapters button[aria-current] {border-color:#c4c4bc;box-shadow:0 6px 20px -10px #17171724}
.quick-chapters button[aria-current] span {background:var(--ink);color:white}
.quick-film button svg {color:inherit;stroke:currentColor}
@media(hover:hover) {
  .quick-chapters button:hover {transform:translateY(-2px);border-color:#a5a59f}
  .quick-controls button:hover {box-shadow:0 0 0 3px #17171718}
}
@media(max-width:950px) {
  .quick-film {grid-template-columns:minmax(250px, .8fr) 1.2fr;column-gap:32px}
  .quick-controls {gap:6px}
  .quick-chapters button {padding:10px 14px;gap:12px}
}
@media(max-width:740px) {
  .download-site main #guide {padding-top:98px}
  .quick-film {grid-template-areas:"intro" "phone" "controls" "chapters";grid-template-columns:minmax(0,440px);grid-template-rows:auto}
  .quick-intro {text-align:center;margin-bottom:22px}
  .download-site .quick-intro h2 {margin:8px 0}
  .quick-intro p {font-size:15px}
  .quick-phone {width:min(88%,clamp(212px,27svh,280px))}
  .quick-controls {margin:24px 0 18px;gap:8px}
  .quick-controls button:last-child {width:90px}
  .quick-chapters button {font-size:15px}
}
@media(max-width:375px) {
  .quick-controls {gap:5px}
  .quick-controls span:nth-of-type(2) {display:none}
  .quick-chapters button {font-size:14px;gap:9px}
}
@media(prefers-reduced-motion:reduce) {
  .quick-chapters button,.quick-chapters span {transition:none}
  .quick-chapters button:hover {transform:none}
}
`;
