export const productShowcaseCss = `
.download-site .product-showcase{padding-top:110px;padding-bottom:70px;overflow:hidden}
.download-site .showcase-heading{display:flex;align-items:end;justify-content:space-between;gap:30px;margin-bottom:36px}
.download-site .showcase-kicker{display:block;font-size:10px;letter-spacing:.1em;color:#77776f;margin-bottom:18px}
.download-site .showcase-heading h2,.download-site .showcase-experience h2,.download-site .showcase-web h2{font-size:clamp(33px,3.6vw,51px);font-weight:500;letter-spacing:-.04em;line-height:1.15}
.download-site .showcase-heading h2>span,.download-site .showcase-experience h2>span,.download-site .showcase-web h2>span{color:#77776f}
.download-site .showcase-pause{display:flex;align-items:center;justify-content:center;gap:8px;border:1px solid #d7d7d0;background:#fff;color:#252522;border-radius:30px;min-height:44px;padding:10px 17px;font:inherit;font-size:12px;cursor:pointer;white-space:nowrap}
.download-site .showcase-gallery{width:100%;overflow:hidden}
.download-site .showcase-track{display:flex;width:max-content;animation:ino-gallery-drift 65s linear infinite}
.download-site .showcase-group{display:flex;gap:22px;padding-right:22px}
.download-site .showcase-poster{position:relative;box-sizing:border-box;width:280px;height:445px;flex-shrink:0;overflow:hidden;border:1px solid #d7d7d0;border-radius:27px;background:#ecece7;padding:25px 22px}
.download-site .showcase-poster.poster-0,.download-site .showcase-poster.poster-2{background:#171717;color:white;border-color:#171717}
.download-site .poster-label{font-size:9px;letter-spacing:.09em;opacity:.65}
.download-site .showcase-poster h3{font-size:27px;font-weight:500;letter-spacing:-.04em;line-height:1.13;margin-top:15px;max-width:230px}
.download-site .showcase-poster>p{font-size:11px;line-height:1.7;opacity:.65;margin-top:12px;max-width:220px}
.download-site .poster-preview{position:absolute;top:192px;left:19px;width:390px;height:440px;transform:scale(.62);transform-origin:top left;color:#171717}
.download-site .poster-preview .tour-example{min-height:440px;border:1px solid #deded8;background:#fff;border-radius:22px;overflow:hidden}
.download-site .showcase-poster>img{position:absolute;bottom:4px;right:7px;width:83px;height:110px;object-fit:contain;filter:drop-shadow(0 8px 8px #0002)}
.download-site .poster-example{position:absolute;bottom:13px;left:20px;font-size:6px;letter-spacing:.1em;opacity:.6}
.download-site .showcase-gallery[data-paused=true] .showcase-track,.download-site .showcase-gallery:focus-within .showcase-track{animation-play-state:paused}
@keyframes ino-gallery-drift{to{transform:translateX(-50%)}}
.download-site .showcase-experience{display:grid;grid-template-columns:.9fr 1.1fr;gap:100px;align-items:center;padding-block:110px}
.download-site .showcase-phone-area{display:flex;flex-direction:column;align-items:center;gap:22px;position:relative;padding:25px}
.download-site .showcase-phone-area:before{content:"";position:absolute;inset:8% 0;border-radius:50%;background:radial-gradient(ellipse,#e5e5df,transparent 70%);z-index:0}
.download-site .showcase-phone{position:relative;width:316px;height:540px;border:5px solid #252522;outline:1px solid #8a8a83;border-radius:44px;background:white;padding:12px 10px 24px;box-sizing:border-box;box-shadow:0 28px 35px -25px #0006;overflow:hidden}
.download-site .showcase-phone-top{display:flex;align-items:center;justify-content:space-between;font-size:8px;padding:1px 11px 14px;height:28px;box-sizing:content-box}
.download-site .showcase-phone-top>i{width:90px;height:22px;border-radius:18px;background:#171717}
.download-site .showcase-phone-screen{width:440px;transform:scale(.64);transform-origin:top left;color:#171717;animation:ino-preview-enter 280ms cubic-bezier(.23,1,.32,1) both}
.download-site .showcase-phone-screen .tour-example{min-height:640px;border-radius:20px;background:white;box-shadow:none}
.download-site .showcase-phone-screen .example-top{background:#f5f5f0}
.download-site .showcase-phone-companion{position:absolute;left:17px;right:17px;bottom:28px;background:#f0f0eb;border-radius:16px;padding:12px;display:flex;align-items:center;gap:12px}.download-site .showcase-phone-companion>img{width:57px;height:72px;object-fit:contain}.download-site .showcase-phone-companion>div{display:flex;flex-direction:column;gap:7px}.download-site .showcase-phone-companion b{font-size:11px;font-weight:500}.download-site .showcase-phone-companion span{font-size:8px;color:#77776f}
.download-site .showcase-home-indicator{position:absolute;bottom:9px;left:32%;right:32%;height:4px;background:#171717;border-radius:4px}
.download-site .showcase-experience-copy>p,.download-site .showcase-web-copy>p{font-size:15px;line-height:1.9;color:#62625d;margin-top:24px;max-width:450px}
.download-site .showcase-options{display:grid;gap:10px;margin-top:27px;margin-bottom:17px}
.download-site .showcase-options>button{display:flex;align-items:center;gap:18px;text-align:left;border:1px solid #deded8;border-radius:18px;background:#fff;padding:16px 20px;color:#171717;font-family:inherit;cursor:pointer;min-height:75px;transition:background-color 180ms ease-out,color 180ms ease-out}
.download-site .showcase-options>button[aria-pressed=true]{background:#171717;border-color:#171717;color:white}
.download-site .showcase-options>button>span{font-size:20px;opacity:.5;font-variant-numeric:tabular-nums}
.download-site .showcase-options>button>div{flex:1;display:flex;flex-direction:column;gap:6px}
.download-site .showcase-options b{font-size:14px;font-weight:500}
.download-site .showcase-options small{font-size:11px;opacity:.6}
.download-site .showcase-example-note{font-size:10px;color:#77776f}
.download-site .showcase-web{display:grid;grid-template-columns:.9fr 1.1fr;gap:55px;padding:48px;border:1px solid #deded8;border-radius:32px;background:white;align-items:center}
.download-site .showcase-web-points{display:flex;flex-wrap:wrap;gap:13px;margin-top:22px;font-size:10px;color:#62625d}
.download-site .showcase-web-points>span{display:flex;align-items:center;gap:6px}
.download-site .showcase-web-link{display:inline-flex;align-items:center;gap:17px;margin-top:28px;padding:13px 17px;min-height:44px;box-sizing:border-box;border-radius:14px;background:#171717;color:white;text-decoration:none;font-size:12px}
.download-site .showcase-web-art{height:355px;position:relative;border-radius:25px;background:#ecece7;overflow:hidden;padding:25px;box-sizing:border-box}
.download-site .showcase-web-art .hero-workspace{position:relative!important;top:0!important;left:0!important;width:650px!important;height:475px!important;transform:scale(.68);transform-origin:top left;border-radius:20px}
.download-site .showcase-web-art>img{position:absolute;right:9px;bottom:0;width:90px;height:117px;object-fit:contain;filter:drop-shadow(0 9px 9px #0002)}
@keyframes ino-preview-enter{from{opacity:0;transform:translateY(8px) scale(.64)}to{opacity:1;transform:translateY(0) scale(.64)}}
@media(hover:hover) and (pointer:fine){.download-site .showcase-gallery:hover .showcase-track{animation-play-state:paused}.download-site .showcase-pause:hover{background:#ecece7}.download-site .showcase-options>button:not([aria-pressed=true]):hover{background:#ecece7}}
.download-site .product-showcase :is(button,a):focus-visible{outline:2px solid #777;outline-offset:4px}
@media(max-width:1100px){.download-site .showcase-experience{gap:45px}.download-site .showcase-web{padding:30px;gap:28px}.download-site .showcase-web-art{height:300px;padding:17px}.download-site .showcase-web-art .hero-workspace{transform:scale(.53)}}
@media(max-width:850px){.download-site .showcase-experience{grid-template-columns:1fr;gap:25px;padding-block:75px}.download-site .showcase-experience-copy{max-width:560px;justify-self:center}.download-site .showcase-web{grid-template-columns:1fr}.download-site .showcase-web-art{height:350px}.download-site .showcase-web-art .hero-workspace{transform:scale(.65)}}
@media(max-width:640px){.download-site .product-showcase{padding-top:75px;padding-bottom:30px}.download-site .showcase-heading{display:block;margin-bottom:25px}.download-site .showcase-pause{margin-top:22px}.download-site .showcase-poster{width:250px;height:420px;padding:23px 20px}.download-site .showcase-group{gap:16px;padding-right:16px}.download-site .showcase-poster h3{font-size:25px}.download-site .poster-preview{transform:scale(.55);left:17px;top:185px}.download-site .showcase-phone-area{padding:15px 0}.download-site .showcase-phone{width:280px;height:500px;padding:12px 9px}.download-site .showcase-phone-screen{transform:scale(.57);animation:none}.download-site .showcase-web{padding:24px;border-radius:27px}.download-site .showcase-web-art{height:245px;padding:14px}.download-site .showcase-web-art .hero-workspace{transform:scale(.43)}.download-site .showcase-web h2{font-size:31px}.download-site .showcase-options>button{padding:15px}.download-site .showcase-phone-top{padding-inline:8px}}
@media(prefers-reduced-motion:reduce){.download-site .showcase-track{animation:none}.download-site .showcase-gallery{overflow-x:auto}.download-site .showcase-group[aria-hidden=true]{display:none}.download-site .showcase-phone-screen{animation:none}.download-site .showcase-options>button{transition:none}}
`;
