export const quickStartCss = `
/* The site reserves 96px for the fixed navigation. Put that space inside the
   light section so the preceding dark panel doesn't show behind the header. */
.download-site main #guide {padding-top:116px;scroll-margin-top:-96px}
.quick-film {
  display:grid;
  grid-template-areas:"phone intro" "phone description";
  grid-template-columns:minmax(0,380px) minmax(0,600px);
  grid-template-rows:auto auto;
  align-items:center;
  justify-content:center;
  column-gap:clamp(40px,4vw,64px);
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
.quick-display video {display:block;aspect-ratio:624/1352;width:100%;cursor:default}
.quick-display video::cue {font:500 14px "DM Sans",sans-serif;background:#151515eb;color:#fff}
.download-site .quick-toggle {position:absolute;inset:0;width:100%;height:100%;padding:0;border:0;border-radius:inherit;background:transparent;color:inherit;cursor:default;box-shadow:none}
.quick-about {grid-area:description;align-self:start;display:grid;gap:24px;margin-top:30px}
.download-site .quick-about h3 {font-size:20px;font-weight:500;line-height:1.3;letter-spacing:-.025em;margin:0 0 7px}
.quick-about p {font-size:16px;line-height:1.65;color:var(--mist);max-width:35em}
@media(max-width:950px) {
  .quick-film {grid-template-columns:minmax(250px, .8fr) 1.2fr;column-gap:32px}
}
@media(max-width:740px) {
  .download-site main #guide {padding-top:98px}
  .quick-film {grid-template-areas:"intro" "phone" "description";grid-template-columns:minmax(0,440px);grid-template-rows:auto}
  .quick-intro {text-align:center;margin-bottom:22px}
  .download-site .quick-intro h2 {margin:8px 0}
  .quick-intro p {font-size:15px}
  .quick-phone {width:min(88%,clamp(212px,27svh,280px))}
}
`;
