import { useEffect } from "react";
import logo from "../assests/logo.svg";
import { ArrowRight, Sparkles, X } from "lucide-react";

export default function WelcomeModal({ name, onClose }) {
  const firstName = name.trim().split(/\s+/)[0] || "developer";

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="modal-backdrop welcome-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="welcome-modal" role="dialog" aria-modal="true" aria-labelledby="welcome-title" aria-describedby="welcome-description">
        <button className="icon-button welcome-close" type="button" onClick={onClose} aria-label="Close welcome message"><X size={18} /></button>
        <div className=""><img className="logo-mark" src={logo} alt="" /></div>
        <span className="welcome-modal-kicker"><Sparkles size={13} /> YOUR VAULT IS READY</span>
        <h2 id="welcome-title">Welcome, {firstName}<span>.</span></h2>
        <p id="welcome-description">We’ve added <strong>6 predefined snippets</strong> to get you started. Feel free to explore, use, and edit them to make each one your own.</p>
        <div className="welcome-modal-count"><span>06</span><span>STARTER SNIPPETS<br />READY TO USE</span></div>
        <button className="button button-primary welcome-modal-action" type="button" onClick={onClose} autoFocus>
          Happy coding, {firstName}! <ArrowRight size={16} />
        </button>
      </section>
    </div>
  );
}
