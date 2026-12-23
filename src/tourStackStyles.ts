export const tourStackCss = `
.download-site .product-tour .tour-tabs{margin-bottom:30px}
.download-site .product-tour .tour-tabs>a{display:flex;align-items:center;justify-content:flex-start;gap:11px;flex:1;min-height:58px;padding:15px 20px;border-radius:16px;font-size:15px;line-height:1.4;color:#62625d;text-decoration:none;transition:background-color 180ms ease-out,color 180ms ease-out}
.download-site .product-tour .tour-tabs>a[aria-current=step]{background:#171717;color:#fff}
.download-site .product-tour .tour-tabs>a:focus-visible{outline:2px solid #171717;outline-offset:3px}
.download-site .tour-stack-list{position:relative}
.download-site .feature-card-anchor{height:1px;margin-bottom:-1px;pointer-events:none}
.download-site .feature-card{position:relative;display:grid;grid-template-columns:.85fr 1.15fr;gap:56px;min-height:560px;box-sizing:border-box;padding:38px;border-radius:32px;margin-bottom:0;background:#ecece7;color:#171717;border:1px solid #d7d7d0;overflow:hidden;box-shadow:0 18px 40px -32px #0005}
.download-site .feature-card-gap{height:clamp(54px,9vh,96px)}
.download-site .product-tour[data-stacked=true] .feature-card{position:sticky}
.download-site .product-tour:not([data-stacked=true]) .feature-card{top:auto!important}
.download-site .feature-card--attendance{background:#171717;color:#fff;border-color:#171717}
.download-site .feature-card--expenses{background:#deded7}
.download-site .feature-card .tour-story{animation:none;display:flex;flex-direction:column;gap:23px;min-width:0}
.download-site .feature-card .tour-story h3{font-size:clamp(32px,3.3vw,49px);line-height:1.12;font-weight:500;letter-spacing:-.04em;max-width:440px;margin:0}
.download-site .feature-card-label{display:flex;align-items:center;gap:10px;font-size:11px;line-height:1.6;color:#686862}
.download-site .feature-card--attendance .feature-card-label{color:#c3c3bc}
.download-site .feature-card-description{margin-top:auto}
.download-site .feature-card-description>p{font-size:15px;line-height:1.85;color:#62625d;max-width:390px;margin:0}
.download-site .feature-card .tour-detail{font-size:12px;line-height:1.8;color:#62625d;margin-top:23px}
.download-site .feature-card--attendance .feature-card-description>p,.download-site .feature-card--attendance .tour-detail{color:#c3c3bc}
.download-site .feature-card-visual{min-width:0;height:440px;align-self:center;color:#171717}
.download-site .feature-card-visual .tour-example{height:100%;min-height:0;border-radius:23px;box-shadow:0 16px 35px -25px #0005;background:#fff;border:1px solid #deded8}
.download-site .feature-card .example-top{height:34px}
.download-site .feature-card :is(.attendance-example,.journal-example,.expenses-example){padding:16px}
.download-site .feature-card .example-heading h4{font-size:20px;margin-top:6px}
.download-site .feature-card .example-timer{padding:12px;margin-top:12px}
.download-site .feature-card .example-timer>strong{font-size:40px;margin:6px 0}
.download-site .feature-card .session-times{padding-block:10px}
.download-site .feature-card .example-progress{margin-top:12px}
.download-site .feature-card .example-progress>div:not(.progress-track){margin:6px 0}
.download-site .feature-card .journal-paper{margin-top:14px;padding:18px}
.download-site .feature-card .journal-paper p{font-size:13px;line-height:1.7}
.download-site .feature-card .expense-balance{padding:16px;margin-top:14px}
.download-site .feature-card .expense-lines>div{padding-block:10px}
@media(hover:hover) and (pointer:fine){.download-site .product-tour .tour-tabs>a:not([aria-current=step]):hover{background:#deded7;color:#171717}}
@media(max-width:1050px){.download-site .feature-card{gap:28px;padding:28px}.download-site .feature-card .tour-story h3{font-size:33px}.download-site .feature-card-description>p{font-size:14px}}
@media(max-width:850px){.download-site .feature-card{grid-template-columns:1fr;min-height:0;gap:28px;padding:27px}.download-site .feature-card .tour-story{gap:17px}.download-site .feature-card .tour-story h3{max-width:550px}.download-site .feature-card-description{margin-top:0}.download-site .feature-card-description>p{max-width:560px}.download-site .feature-card-visual{height:440px}.download-site .product-tour .tour-tabs>a{padding:14px 12px;font-size:13px;gap:8px}}
@media(max-width:640px){.download-site .feature-card-gap{height:38px}.download-site .feature-card{padding:22px;border-radius:26px;gap:24px;margin-bottom:0}.download-site .feature-card .tour-story h3{font-size:31px;letter-spacing:-.035em}.download-site .feature-card-label{font-size:10px}.download-site .feature-card .tour-detail{font-size:11px;margin-top:15px}.download-site .feature-card-visual{height:420px}.download-site .feature-card .example-heading h4{font-size:19px}.download-site .feature-card :is(.attendance-example,.journal-example,.expenses-example){padding:13px}.download-site .feature-card .example-timer>strong{font-size:35px}.download-site .feature-card .journal-paper{padding:13px}.download-site .feature-card .journal-paper p{font-size:12px}.download-site .product-tour .tour-tabs{gap:2px;margin-bottom:24px}.download-site .product-tour .tour-tabs>a{font-size:11px;gap:5px;min-height:54px;padding:12px 8px;border-radius:12px}}
@media(prefers-reduced-motion:reduce){.download-site .feature-card{position:relative!important;top:auto!important;transform:none!important}.download-site .product-tour .tour-tabs>a{transition:none}}
`;
