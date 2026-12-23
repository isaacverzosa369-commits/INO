export const navigationCss = `
html:has(.download-site){scroll-padding-top:96px}
.nav-shell{height:100px}
.download-site .site-header{position:fixed;top:0;left:50%;transform:translateX(-50%);z-index:50;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;width:min(1200px,calc(100% - 112px));height:100px;gap:32px;padding:0;background:#fffffffa;border:0;border-radius:0;transition:width .38s cubic-bezier(.22,1,.36,1),height .38s cubic-bezier(.22,1,.36,1),top .38s cubic-bezier(.22,1,.36,1),padding .38s cubic-bezier(.22,1,.36,1),border-radius .38s cubic-bezier(.22,1,.36,1),box-shadow .3s}
.download-site .site-header .brand{justify-self:start;gap:11px}
.download-site .site-header .brand img{width:42px;height:42px;border-width:1px;box-shadow:0 3px 8px -3px #11212d2b}
.download-site .site-header .brand>span{font-size:27px;font-weight:600;letter-spacing:-.035em}
.download-site .site-header .site-navigation{position:static;display:flex;flex-direction:row;align-items:center;gap:29px;margin:0;padding:0;background:transparent;border:0;box-shadow:none;font-size:13px;color:#52646f}
.download-site .site-header .site-navigation>a{display:flex;align-items:center;min-height:44px;white-space:nowrap;padding:12px 0;transition:color .18s}
.download-site .site-header .site-navigation>a:after{display:block;bottom:7px}
.download-site .site-header .site-navigation>a:hover{color:#11212d}
.download-site .site-header .nav-download{justify-self:end;display:flex;align-items:center;gap:16px;min-height:48px;padding:6px 7px 6px 20px;background:#11212d;color:#fff!important;border:0;border-radius:999px;font-size:13px;font-weight:500;white-space:nowrap}
.nav-action-arrow{display:grid;place-items:center;width:34px;height:34px;flex-shrink:0;background:#fff;color:#11212d;border-radius:50%;transition:transform .22s}
.download-site .site-header .nav-download:hover{background:#253745;transform:translateY(-2px)}
.download-site .site-header .nav-download:hover .nav-action-arrow{transform:rotate(45deg)}
.download-site .site-header .nav-download:active{transform:translateY(1px)}
.download-site .site-header .mobile-menu,.mobile-link-arrow{display:none}
.download-site .site-header.is-compact{top:16px;width:min(850px,calc(100% - 64px));height:70px;grid-template-columns:44px 1fr auto;gap:22px;padding:10px 11px 10px 16px;border:1px solid #dce3e7;border-radius:40px;box-shadow:0 12px 30px -12px #11212d33,0 3px 9px -4px #11212d1f;background:#fffffffc}
.download-site .site-header.is-compact .brand>span{display:none}
.download-site .site-header.is-compact .brand img{width:38px;height:38px}
.download-site .site-header.is-compact .site-navigation{justify-content:center;gap:26px;font-size:12px}
.download-site .site-header.is-compact .nav-download{min-height:46px;padding-left:17px;font-size:12px}
.download-site .site-header.is-compact .nav-action-arrow{width:32px;height:32px}
@media(max-width:1100px){.download-site .site-header{width:calc(100% - 72px);gap:22px}.download-site .site-header .site-navigation{gap:22px;font-size:12px}.download-site .site-header .brand>span{font-size:25px}.download-site .site-header .nav-download{font-size:12px;gap:11px;padding-left:17px}}
@media(min-width:761px) and (max-width:850px){.download-site .site-header{width:calc(100% - 48px);gap:16px}.download-site .site-header .brand{gap:7px}.download-site .site-header .brand img{width:35px;height:35px}.download-site .site-header .brand>span{font-size:22px}.download-site .site-header .site-navigation{gap:17px;font-size:11px}.download-site .site-header .nav-download{font-size:11px;gap:8px;padding-left:13px}.download-site .site-header .nav-action-arrow{width:29px;height:29px}.download-site .site-header.is-compact{gap:15px}.download-site .site-header.is-compact .site-navigation{gap:18px;font-size:11px}}
@media(max-width:760px){
 .nav-shell{height:94px}
 .download-site .site-header,.download-site .site-header.is-compact{top:12px;width:calc(100% - 32px);height:68px;grid-template-columns:1fr auto 36px;gap:10px;padding:9px 11px;border:1px solid var(--border);border-radius:24px;background:#fffffffc;box-shadow:0 5px 18px -10px #11212d2b}
 .download-site .site-header.is-compact{box-shadow:0 10px 26px -12px #11212d38}
 .download-site .site-header .brand,.download-site .site-header.is-compact .brand{gap:8px}
 .download-site .site-header .brand>span,.download-site .site-header.is-compact .brand>span{display:inline;font-size:23px}
 .download-site .site-header .brand img,.download-site .site-header.is-compact .brand img{width:34px;height:34px}
 .download-site .site-header .nav-download,.download-site .site-header.is-compact .nav-download{min-height:44px;gap:8px;padding:5px 5px 5px 12px;font-size:11px}
 .download-site .site-header .nav-action-arrow,.download-site .site-header.is-compact .nav-action-arrow{width:28px;height:28px}
 .download-site .site-header .nav-action-arrow>svg{width:15px;height:15px}
 .download-site .site-header .mobile-menu{display:grid;place-items:center;width:36px;height:44px;padding:0;border:0;border-radius:12px;background:#f1f4f6;color:#11212d!important;transition:background .18s}
 .download-site .site-header .mobile-menu:hover{background:#e4eaee}
 .download-site .site-header .site-navigation,.download-site .site-header.is-compact .site-navigation{position:absolute;display:none;top:calc(100% + 10px);left:0;right:0;margin:0;padding:12px 18px;flex-direction:column;align-items:stretch;gap:0;border:1px solid var(--border);border-radius:20px;background:#fff;box-shadow:0 18px 35px -18px #11212d40;max-height:calc(100dvh - 108px);overflow-y:auto}
 .download-site .site-header .site-navigation.is-open{display:flex;animation:ino-menu-open .18s cubic-bezier(.22,1,.36,1)}
 .download-site .site-header .site-navigation>a,.download-site .site-header .site-navigation>a:nth-child(3){display:flex;align-items:center;justify-content:space-between;gap:18px;min-height:58px;padding:15px 5px;border-bottom:1px solid var(--border);font-size:15px;color:#11212d}
 .download-site .site-header .site-navigation>a:last-child{border-bottom:0}
 .download-site .site-header .site-navigation>a:after{display:none}
 .download-site .site-header .site-navigation>a:hover{color:#52646f}
 .download-site .site-header .mobile-link-arrow{display:block;flex-shrink:0;color:#52646f}
}
@media(max-width:360px){.download-site .site-header,.download-site .site-header.is-compact{width:calc(100% - 24px);padding-inline:9px;gap:7px;grid-template-columns:1fr auto 32px}.download-site .site-header .brand,.download-site .site-header.is-compact .brand{gap:6px}.download-site .site-header .brand>span,.download-site .site-header.is-compact .brand>span{font-size:21px}.download-site .site-header .brand img,.download-site .site-header.is-compact .brand img{width:30px;height:30px}.download-site .site-header .nav-download,.download-site .site-header.is-compact .nav-download{font-size:10px;gap:6px;padding-left:10px}.download-site .site-header .mobile-menu{width:32px}}
@keyframes ino-menu-open{from{opacity:.4;transform:translateY(-5px)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){.download-site .site-header,.download-site .site-header *{transition:none!important;animation:none!important}}
`;
