export const phonePreviewCss = `
.download-site .phone {
  inset:0;transform-origin:center;
  position:absolute;z-index:2;
  width:267px;height:556px;padding:9px;
  border:1px solid #48494b;border-radius:46px;
  background:linear-gradient(115deg,#373739,#8d8d90 9%,#454548 20%,#343436 46%,#79797a 58%,#333438 70%,#78787a 95%,#414348);
  box-shadow:inset 0 0 0 1px #ffffff65,0 2px 3px #0003,0 14px 22px -10px #0004,0 35px 46px -24px #12131655;

}
.download-site .phone::before {content:"";position:absolute;inset:2px;background:#080809;border-radius:43px}
.phone-keys i{position:absolute;background:linear-gradient(90deg,#222,#888 45%,#252526);width:3px;left:-4px;border-radius:2px 0 0 2px;top:99px;height:24px}
.phone-keys i:nth-child(2){top:144px;height:43px}
.phone-keys i:nth-child(3){top:198px;height:43px}
.phone-keys i:last-child{left:auto;top:161px;height:68px;border-radius:0 2px 2px 0}
.download-site .phone-screen{position:relative;height:100%;padding:7px 14px 0;border:0;border-radius:36px;background:var(--navy);overflow:hidden}
.phone-screen::after{content:"";position:absolute;bottom:5px;left:50%;transform:translateX(-50%);width:87px;height:3.5px;border-radius:6px;background:#101011}
.download-site .phone-status{position:relative;height:24px;color:#0b0b0c;padding:0 8px 0 16px;font:600 10px/1 system-ui}
.phone-status>span:last-child{display:flex;gap:2px;align-items:center}
.download-site .phone .island{position:absolute;left:50%;transform:translateX(-50%);width:78px;height:22px;background:#050505;border-radius:16px}
.phone .island::after{content:"";position:absolute;right:6px;top:6px;width:10px;height:10px;border-radius:50%;background:radial-gradient(circle at 62% 32%,#394264,#111328 24%,#030409 54%,#15151a 75%)}
.phone .preview-brand{margin:13px 0 18px}
.phone .preview-brand>span{display:grid;place-items:center;background:white;width:24px;height:24px;border-radius:9px;border:1px solid var(--line)}
.phone .preview-greeting,.phone .preview-stats,.phone .preview-tiles>div{border-radius:13px}
.phone .preview-row{font-size:12px}
.phone .preview-nav{left:11px;right:11px;bottom:17px;padding:5px 9px;height:43px;border:1px solid #0001;border-radius:26px;background:white;align-items:center;color:#595957;box-shadow:0 4px 15px #0001}
.phone .preview-nav b,.phone .preview-nav span{display:grid;place-items:center;border-radius:50%;width:28px;height:28px;color:#181818;background:#efefed}
.phone .preview-nav span{width:39px;height:39px;color:white;background:#171717;transform:translateY(-17px);border:2px solid white;box-shadow:0 3px 6px #0002}

.download-site .phone-stage{
  --device-scale:.85;position:absolute;bottom:13px;right:clamp(-48px, 600px - 50vw, -12px);width:267px;height:556px;z-index:3;
  transform:scale(var(--device-scale));transform-origin:bottom right;isolation:isolate;
}
.download-site .phone-stage .phone{
  transition:transform 540ms cubic-bezier(.22,1,.36,1);
  box-shadow:3px 0 1px #68686b,6px 0 1px #29292c,10px 17px 24px -11px #0004,16px 30px 54px -22px #12131666;
}
.phone-stage .phone-keys i:last-child{right:-8px;box-shadow:1px 0 1px #111}
.phone-stage .phone-companion{
  position:absolute;z-index:4;left:-32%;bottom:1%;width:112%;height:51%;
  object-fit:contain;pointer-events:none;
  transition:opacity 310ms ease 55ms,transform 460ms cubic-bezier(.22,1,.36,1);
}
.download-site .phone-reveal{
 position:absolute;inset:0 -8% 0 -18%;z-index:5;background:transparent;border:0;padding:0;border-radius:46px;
 cursor:pointer;touch-action:manipulation;
}
.phone-reveal:focus-visible{outline:3px solid currentColor;outline-offset:6px}
.phone-stage:has(.phone-reveal[aria-pressed="true"]){--phone-open:1}
@media(hover:hover) and (pointer:fine){
 .phone-stage:has(.phone-reveal:hover){--phone-open:1}
}
.download-site .phone-stage .phone{
 transform:perspective(1650px) translateY(calc(-9px * var(--phone-open,0))) rotateZ(calc(7deg - 7deg * var(--phone-open,0))) rotateY(calc(-12deg - 6deg * var(--phone-open,0)));
}
.phone-stage .phone-companion{
 opacity:calc(1 - var(--phone-open,0));
 transform:translateY(calc(8px * var(--phone-open,0))) scale(calc(1 - .04 * var(--phone-open,0)));
}

.phone .preview-date,.phone .preview-stats small,.phone .preview-tiles small,.phone .preview-row>span{font-size:9px;letter-spacing:0}
.phone .preview-greeting p{font-size:11px;line-height:1.4}
.phone .preview-tiles strong{font-size:14px}
.phone .preview-tiles>div{padding:8px}
.phone .preview-brand{margin:10px 0 14px}
.phone .preview-row{margin:13px 0 8px}
@media(max-width:850px){
 .download-site .phone-stage .phone{
  transform:translateY(calc(-7px * var(--phone-open,0))) rotate(calc(5deg - 5deg * var(--phone-open,0)));
  box-shadow:4px 0 1px #48484a,8px 15px 24px -10px #0004,13px 26px 40px -20px #12131655;
 }
 .phone-stage .phone-keys i:last-child{right:-6px}
 .phone .preview-date,.phone .preview-stats small,.phone .preview-tiles small,.phone .preview-row>span{font-size:10px}
 .phone .preview-stats{padding:9px 12px}
 .phone .phone-status{font-size:11px}
}
@media(prefers-reduced-motion:reduce){.download-site .phone-stage .phone{transform:none}}
@media(min-width:1500px){.download-site .phone-stage{--device-scale:.91;bottom:14px}}
@media(max-width:1100px){.download-site .phone-stage{--device-scale:.74;right:0}}
@media(max-width:850px){.download-site .phone-stage{--device-scale:.64;bottom:10px}}
@media(max-width:640px){.download-site .phone-stage{--device-scale:.69;right:9px;bottom:10px}}
@media(max-width:360px){.download-site .phone-stage{--device-scale:.61}}
`;
