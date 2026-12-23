export const footerFaqCss = `
html:has(.download-site){scroll-behavior:smooth}
.download-site main section[id]{scroll-margin-top:110px}
.download-site .faq-item{border-bottom:1px solid var(--border)}
.download-site .faq-item:last-child{border-bottom:0}
.download-site .faq-question{display:flex;align-items:center;justify-content:space-between;width:100%;gap:22px;min-height:86px;padding:23px 0;border:0;background:transparent;text-align:left;color:#171717;font-family:inherit;font-size:16px;font-weight:500;line-height:1.6;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.download-site .faq-question svg{flex-shrink:0;color:#777;transition:transform 280ms var(--ease-out)}
.download-site .faq-question[aria-expanded=true] svg{transform:rotate(180deg)}
.download-site .faq-question:focus-visible{outline:2px solid #171717;outline-offset:5px;border-radius:6px}
.download-site .faq-answer{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows 280ms var(--ease-out),opacity 220ms var(--ease-out)}
.download-site .faq-answer.is-open{grid-template-rows:1fr;opacity:1}
.download-site .faq-answer-inner{min-height:0;overflow:hidden}
.download-site .faq-answer p{margin:0;padding:0 28px 25px 0;font-size:14px;line-height:1.9;color:#62625d}
.download-site .site-footer{width:100%;max-width:none;padding:61px 0 0;margin:0;background:#fff;color:#171717;border-radius:0;border-top:1px solid #e2e2dc}
.download-site .footer-top{grid-template-columns:1.7fr 1fr 1fr 1.15fr;gap:48px;padding-bottom:48px}
.download-site .site-footer .brand{font-size:32px;color:#171717;letter-spacing:-.04em}
.download-site .site-footer .brand img{width:43px;height:43px}
.download-site .footer-intro>p{max-width:240px;margin-top:20px;color:#696963;font-size:14px;line-height:1.8}
.download-site .site-footer .footer-column>span:first-child{font-size:11px;color:#62625d;letter-spacing:.08em;margin-bottom:14px}
.download-site .footer-column>a{font-size:14px;color:#252522;min-height:44px;display:flex;align-items:center;gap:8px;transition:color 160ms ease-out}
.download-site .footer-muted{font-size:12px;color:#77776f;min-height:34px;display:flex;align-items:center}
.download-site .footer-column .web-app-link{width:fit-content;padding:10px 14px;margin:2px 0 12px;background:#171717;color:#fff;border-radius:13px;font-size:13px;gap:9px}
.download-site .footer-bottom{border-top:1px solid #e2e2dc;display:flex;justify-content:space-between;align-items:center;gap:20px;padding:24px 0;font-size:12px;color:#77776f;letter-spacing:0;line-height:1.8}
.download-site .footer-bottom>a{display:flex;align-items:center;gap:10px;min-height:44px;color:#252522;font-size:12px}
.download-site .footer-bottom>span:nth-child(2){font-size:12px;letter-spacing:0;color:#77776f}
@media(hover:hover) and (pointer:fine){.download-site .footer-column>a:hover,.download-site .footer-bottom>a:hover{color:#171717;text-decoration:underline;text-underline-offset:5px}.download-site .footer-column .web-app-link:hover{background:#353532;color:#fff;text-decoration:none}.download-site .faq-question:hover{color:#62625d}}
@media(max-width:850px){.download-site .footer-top{grid-template-columns:1.3fr 1fr 1fr;gap:30px}.download-site .footer-intro{grid-column:1/-1;display:block}.download-site .footer-intro>p{max-width:330px;margin-top:13px}.download-site .footer-column:last-child{grid-column:auto}.download-site .footer-bottom>span:nth-child(2){display:none}}
@media(max-width:640px){.download-site .site-footer{padding-top:37px}.download-site .footer-top{grid-template-columns:1fr 1fr;gap:27px 24px;padding-bottom:29px}.download-site .footer-intro{grid-column:1/-1}.download-site .footer-column:last-child{grid-column:1/-1;padding-top:12px;border-top:1px solid #e2e2dc}.download-site .footer-column>a{font-size:14px}.download-site .footer-bottom{padding-block:16px;gap:12px;flex-wrap:wrap}.download-site .faq-question{font-size:15px;min-height:78px;padding-block:21px}.download-site .faq-answer p{padding-right:4px}}
@media(prefers-reduced-motion:reduce){html:has(.download-site){scroll-behavior:auto}.download-site .faq-answer,.download-site .faq-question svg{transition:none}}
`;
