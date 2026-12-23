const studyAsset = require("../assets/ino-midnight-study.png");
const studyBackground: string =
  typeof studyAsset === "string" ? studyAsset : studyAsset.uri;
export const welcomeStudyCss = `
.web-welcome{background:#fff;color:#171717;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.welcome-art,.welcome-form{min-width:0;box-sizing:border-box}
.welcome-art{position:relative;isolation:isolate;min-height:760px;padding:70px 40px;background:#171717 url("${studyBackground}") center/cover no-repeat;color:#fff;overflow:hidden}
.welcome-art:before{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,#0002,transparent 30%,#0004 60%,#000d)}
.welcome-art:after{content:'A SPACE FOR YOUR NEXT CHAPTER';position:absolute;bottom:35px;font-size:9px;letter-spacing:2.3px;color:#dedede}
.welcome-art img{width:min(270px,65%);height:295px;object-fit:contain;filter:drop-shadow(0 18px 18px #0006);margin-top:60px}
.welcome-art h1{font-size:60px;font-weight:600;letter-spacing:-2px;margin:20px 0 10px}
.welcome-art p{font-size:15px;line-height:1.9;text-align:center;color:#ededed;margin:0;text-shadow:0 2px 12px #000}
.welcome-form{max-width:510px;padding:65px 48px}
.welcome-label{font-size:10px;letter-spacing:2px;color:#626262;font-weight:600;padding-left:13px;border-left:2px solid #171717}
.welcome-form>p{color:#626262;margin:20px 0 24px}.welcome-divider{color:#626262}.welcome-divider:before,.welcome-divider:after{background:#e3e3e3}
.local-workspace{border-color:#d8d8d8;color:#171717;background:#f7f7f7;transform:none}.local-workspace:hover{background:#ececec;transform:none}
.welcome-form .local-note{font-size:12px;margin:14px 0 24px}.welcome-home{color:#171717}.web-welcome :focus-visible{outline:2px solid #171717;outline-offset:4px}
@media(max-width:800px){.web-welcome{grid-template-columns:minmax(0,1fr)}.welcome-art{min-height:340px;padding:25px 24px 45px;background-position:center 48%}.welcome-art img{height:155px;width:155px;margin-top:0}.welcome-art h1{font-size:36px;margin:4px 0 7px}.welcome-art p{font-size:12px;line-height:1.7}.welcome-art:after{bottom:17px;font-size:7px;letter-spacing:1.5px}.welcome-form{padding:35px 24px 45px;max-width:500px}.welcome-form h2{font-size:29px}}
`;
