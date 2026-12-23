export const phonePreviewCss = `
.download-site .phone{--device-scale:.68;position:absolute;right:-8px;bottom:0;width:267px;height:544px;padding:5px;border:1px solid #50606b;border-radius:34px;background:#172732;box-shadow:0 22px 34px -16px #11212d42;transform:scale(var(--device-scale));transform-origin:bottom right;transition:none}
.download-site .phone:hover{transform:scale(var(--device-scale))}
.download-site .phone-screen{position:relative;height:100%;padding:12px 15px;border:0;border-radius:28px;background:var(--navy);overflow:hidden}
@media(min-width:1500px){.download-site .phone{--device-scale:.73;right:-10px;bottom:8px}}
@media(max-width:1100px){.download-site .phone{--device-scale:.59;right:-9px}}
@media(max-width:850px){.download-site .phone{--device-scale:.51;right:-12px;bottom:3px}}
@media(max-width:640px){.download-site .phone{--device-scale:.55;right:-3px;bottom:0}}
@media(max-width:360px){.download-site .phone{--device-scale:.49}}
`;
