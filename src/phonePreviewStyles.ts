export const phonePreviewCss = `
.download-site .phone {
  --device-scale:.68;
  position:absolute;right:-8px;bottom:0;z-index:2;
  width:267px;height:556px;padding:9px;
  border:1px solid #303034;border-radius:46px;
  background:linear-gradient(115deg,#292a2c,#c8c6c3 9%,#515256 15%,#28292b 36%,#a5a5a4 58%,#333438 70%,#bdbcb9 95%,#414348);
  box-shadow:inset 0 0 0 1px #ffffff65,0 2px 3px #0003,0 14px 22px -10px #0004,0 35px 46px -24px #12131655;
  transform:scale(var(--device-scale));transform-origin:bottom right;transition:none
}
.download-site .phone::before {content:"";position:absolute;inset:3px;background:#080809;border-radius:42px;box-shadow:0 0 0 1px #111}
.phone-keys i{position:absolute;background:linear-gradient(90deg,#222,#888 45%,#252526);width:3px;left:-4px;border-radius:2px 0 0 2px;top:99px;height:24px}
.phone-keys i:nth-child(2){top:144px;height:43px}
.phone-keys i:nth-child(3){top:198px;height:43px}
.phone-keys i:last-child{left:auto;right:-4px;top:161px;height:68px;border-radius:0 2px 2px 0}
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
@media(min-width:1500px){.download-site .phone{--device-scale:.73;right:-10px;bottom:8px}}
@media(max-width:1100px){.download-site .phone{--device-scale:.59;right:-9px}}
@media(max-width:850px){.download-site .phone{--device-scale:.51;right:-12px;bottom:3px}}
@media(max-width:640px){.download-site .phone{--device-scale:.55;right:-3px;bottom:0}}
@media(max-width:360px){.download-site .phone{--device-scale:.49}}
`;
