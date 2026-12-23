export const tourStackCss = `
.download-site .tour-deck{display:grid;min-width:0;position:relative}
.download-site .tour-card{grid-area:1/1;min-width:0}
.download-site .tour-card[aria-hidden=true]{display:none}
.download-site .tour-scroll-cue{display:none}
.download-site .product-tour[data-stacked=true] .tour-stage{isolation:isolate;background:var(--canvas)}
.download-site .product-tour[data-stacked=true] .tour-deck{height:clamp(460px,calc(100svh - 310px),560px);overflow:hidden;padding-top:0}
.download-site .product-tour[data-stacked=true] .tour-card{display:block;position:absolute;inset:0 0 32px;border-radius:24px;overflow:hidden;background:#fff;border:1px solid #deded8;box-shadow:0 15px 35px -24px #0005}
.download-site .product-tour[data-stacked=true] .tour-example{height:100%;min-height:0;border-radius:23px;box-shadow:none}
.download-site .product-tour[data-stacked=true] .example-top{height:34px}
.download-site .product-tour[data-stacked=true] :is(.attendance-example,.journal-example,.expenses-example){padding:16px}
.download-site .product-tour[data-stacked=true] .example-heading h4{font-size:20px;margin-top:6px}
.download-site .product-tour[data-stacked=true] .example-timer{padding:12px;margin-top:12px}
.download-site .product-tour[data-stacked=true] .example-timer>strong{font-size:40px;margin:6px 0}
.download-site .product-tour[data-stacked=true] .session-times{padding-block:10px}
.download-site .product-tour[data-stacked=true] .example-progress{margin-top:12px}
.download-site .product-tour[data-stacked=true] .example-progress>div:not(.progress-track){margin:6px 0}
.download-site .product-tour[data-stacked=true] .journal-paper{margin-top:14px;padding:18px}
.download-site .product-tour[data-stacked=true] .journal-paper p{font-size:13px;line-height:1.7}
.download-site .product-tour[data-stacked=true] .expense-balance{padding:16px;margin-top:14px}
.download-site .product-tour[data-stacked=true] .expense-lines>div{padding-block:10px}
.download-site .product-tour[data-stacked=true] .tour-scroll-cue{display:flex;align-items:center;gap:24px;margin-top:34px;color:#77776f;font-size:11px}
.download-site .product-tour[data-stacked=true] .tour-scroll-cue>span{font-variant-numeric:tabular-nums;color:#171717}
@media(prefers-reduced-motion:reduce){.download-site .tour-card{transform:none!important;opacity:1!important}}
`;
