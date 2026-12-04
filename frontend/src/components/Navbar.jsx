import { useEffect, useRef } from "react";
import { LogOut, Menu, Moon, Plus, Search, Sun, X } from "lucide-react";
import logo from "../assests/logo.svg";

export default function Navbar({ user, search, onSearch, onNew, onLogout, onMenu, menuOpen, theme, onToggleTheme }) {
  const searchRef = useRef(null);

  useEffect(() => {
    function handleShortcuts(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
        return;
      }

      const target = event.target;
      const isEditing = target instanceof HTMLElement && (
        target.isContentEditable ||
        target.matches("input, textarea, select, [role='textbox']")
      );
      if (event.key.toLowerCase() === "n" && !event.metaKey && !event.ctrlKey && !event.altKey && !isEditing && !document.querySelector("[role='dialog']")) {
        event.preventDefault();
        onNew();
      }
    }

    window.addEventListener("keydown", handleShortcuts);
    return () => window.removeEventListener("keydown", handleShortcuts);
  }, [onNew]);

  return (
    <header className="topbar">
      <button className="icon-button mobile-menu" type="button" onClick={onMenu} aria-label={menuOpen ? "Close menu" : "Open menu"}>
        {menuOpen ? <X size={19} /> : <Menu size={19} />}
      </button>
      <a className="brand topbar-brand" href="/" aria-label="DevSnippet home">
        <img className="logo-mark" src={logo} alt="" />
        <span className="brand-name">DevSnippet</span>
        <span className="version-tag">v1.0</span>
      </a>
      <label className="search-box">
        <Search size={17} aria-hidden="true" />
        <input ref={searchRef} value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search fixes, snippets, #tags..." aria-label="Search snippets" />
        <kbd>Ctrl/⌘ K</kbd>
      </label>
      <div className="topbar-actions">
        <button className="button button-primary new-snippet" type="button" onClick={onNew}><Plus size={17} strokeWidth={2.5} /><span>New snippet</span></button>
        <div className="profile-pill"><span className="profile-avatar">{user.name.trim().charAt(0).toUpperCase()}</span><span className="profile-name">{user.name}</span><span className="profile-role">DEV</span></div>
        <button className="icon-button theme-toggle" type="button" onClick={onToggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
          {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
        </button>
        <button className="icon-button logout-button" type="button" onClick={onLogout} aria-label="Log out" title="Log out"><LogOut size={17} /></button>
      </div>
    </header>
  );
}
