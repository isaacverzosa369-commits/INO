import MobileWelcome from "./MobileWelcome";
import { useWindowDimensions } from "react-native";
import { fontFacesCss } from "./typography";
import { welcomeStudyCss } from "./welcomeStudyStyles";
import React from "react";
import CloudAccount from "./CloudAccount";
import { Theme, themes } from "./ui";
import { documentScrollCss } from "./documentScroll";
import { mascots } from "./mascots";
export default function AuthWelcome({
  onContinue,
}: {
  t: Theme;
  onContinue: () => void;
}) {
  const { width } = useWindowDimensions();
  if (width <= 800) return <MobileWelcome onContinue={onContinue} />;
  return (
    <div className="web-welcome">
      <style>{`
${documentScrollCss}
${fontFacesCss}
.web-welcome{min-height:100svh;display:grid;grid-template-columns:1fr 1fr;background:#06141B;color:#CDD0CF;font-family:"DM Sans",sans-serif}.welcome-art{background:radial-gradient(ellipse at 50% 35%,#4A5C6A,#253745 50%,#11212D 90%);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:60px 40px}.welcome-art img{width:min(330px,75%);height:360px;object-fit:contain;filter:drop-shadow(0 25px 30px #0003)}.welcome-art h1{font-size:58px;letter-spacing:-3px;margin:22px 0 12px}.welcome-art p{font-size:17px;line-height:1.8;text-align:center;color:#CDD0CF}.welcome-form{box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;width:100%;max-width:520px;padding:70px 50px;margin:auto}.welcome-label{font-size:11px;letter-spacing:2px;color:#9BA8AB;font-weight:700}.welcome-form h2{font-size:34px;letter-spacing:-1px;margin:22px 0 14px}.welcome-form>p{font-size:14px;line-height:1.85;color:#9BA8AB;margin:0 0 24px}.welcome-divider{display:flex;align-items:center;gap:16px;margin:22px 0;color:#9BA8AB;font-size:12px}.welcome-divider:before,.welcome-divider:after{content:'';height:1px;flex:1;background:#253745}.local-workspace{min-height:52px;width:100%;border:1px solid #4A5C6A;background:transparent;color:#CDD0CF;border-radius:12px;font-size:14px;font-weight:600;cursor:pointer;transition:background .2s,transform .2s}.local-workspace:hover{background:#253745;transform:translateY(-2px)}.welcome-form .local-note{font-size:12px;margin:14px 0 28px}.welcome-home{color:#CDD0CF;text-decoration:none;font-size:12px;padding:14px 0;display:inline-block}.welcome-home:hover{text-decoration:underline}.web-welcome :focus-visible{outline:3px solid #CDD0CF;outline-offset:4px}@media(max-width:800px){.web-welcome{grid-template-columns:1fr}.welcome-art{padding:35px 24px}.welcome-art img{height:160px;width:160px}.welcome-art h1{font-size:35px;margin:12px 0 0}.welcome-art p{font-size:13px;margin:8px 0}.welcome-form{padding:35px 24px 50px;max-width:500px}.welcome-form h2{font-size:30px}}@media(prefers-reduced-motion:reduce){.local-workspace{transition:none}}
.web-welcome button,.web-welcome input,.web-welcome textarea{font-family:inherit}
${welcomeStudyCss}
`}</style>
      <div className="welcome-art">
        <img src={mascots.welcome} alt="INO cat mascot waving hello" />
        <h1>INO</h1>
        <p>
          Internship Notebook &amp; Organizer
          <br />
          Your time. Your story.
          <br />
          Your internship, all together.
        </p>
      </div>
      <main className="welcome-form">
        <span className="welcome-label">INO FOR WEB</span>

        <p>
          Sign in with the same INO account you use on your phone to access your
          synced internship workspace.
        </p>
        <CloudAccount t={themes.light} welcome />
        <div className="welcome-divider">or</div>
        <button className="local-workspace" onClick={onContinue}>
          Open a local workspace ↗
        </button>
        <p className="local-note">
          No sign-in needed. Your local workspace stays in this browser. Sign in
          whenever you're ready to sync.
        </p>
        <a className="welcome-home" href="/">
          ← Back to INO · Get the mobile app
        </a>
      </main>
    </div>
  );
}
