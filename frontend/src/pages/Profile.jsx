import { useEffect, useState } from "react";
import { ArrowLeft, Save ,User} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

import logo from "../assests/logo.svg";

export default function Profile({ theme, onToggleTheme }) {
  const { user, logout, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "Developer",
    bio: "",
    location: "",
    website: "",
  });
  let style = {
    fontSize: "0.8rem",
    fontWeight: "bold",
    color: "gray",
  };
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      setError("");
      try {
        const { data } = await api.get("/profile");
        setProfile(data.profile);
        setForm({
          name: data.profile.name,
          email: data.profile.email,
          role: data.profile.role || "Developer",
          bio: data.profile.bio || "",
          location: data.profile.location || "",
          website: data.profile.website || "",
        });
      } catch (requestError) {
        setProfile(null);
        setError(requestError.response?.data?.message || "Could not load profile.");
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, []);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function saveProfile(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const { data } = await api.put("/profile", form);
      setProfile(data.profile);
      updateUser({
        name: data.profile.name,
        email: data.profile.email,
      });
      setNotice("Profile updated.");
      setTimeout(() => setNotice(""), 3000);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  }

  async function copyUserId() {
    if (!profile?.userId) return;
    try {
      await navigator.clipboard.writeText(profile.userId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (_error) {
      setError("Could not copy the user ID.");
    }
  }

  const initials = (form.name || user.name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <div className="app-shell">
      {/* <Navbar
        user={profile ? { ...user, name: profile.name } : user}
        search=""
        onSearch={() => {}}
        onNew={() => {}}
        onLogout={logout}
        theme={theme}
        onToggleTheme={onToggleTheme}
      /> */}
      <main className="profile-page">
        <div className="profile-container">
          <Link className="profile-back" to="/">
            <ArrowLeft size={16} /> Back to snippets
          </Link>

          {loading ? (
            <main
                  className="loading-screen"
                  role="status"
                  aria-label="Opening your vault"
                >
                  <span className="loading-logo">
                    <img className="logo-mark" src={logo} alt="" />
                  </span>
                  <p>Loading Profile…</p>
                </main>
          ) : error && !profile ? (
            <div className="profile-loading" role="alert">{error}</div>
          ) : (
            <div className="profile-layout">
              <aside className="profile-summary">
                <div className="profile-large-avatar"><User size={48} /></div>
                <h1>{profile.name}</h1>
                <p className="profile-role-text">{profile?.role || "Developer"}</p>
                {profile?.bio && <p className="profile-bio">{profile?.bio}</p>}
                <dl className="profile-details">
                  {profile?.location && (
                    <>
                      <dt>Location</dt>
                      <dd>{profile?.location}</dd>
                    </>
                  )}
                  {profile?.website && (
                    <>
                      <dt>Website</dt>
                      <dd>
                        <a href={/^https?:\/\//i.test(profile?.website) ? profile.website : `https://${profile.website}`} target="_blank" rel="noreferrer">
                          {profile.website}
                        </a>
                      </dd>
                    </>
                  )}
                </dl>
                <div className="profile-id">
                  <span>USER ID</span>
                  <div className="profile-id-value" style={style}>
                    <span>{profile.userId}</span>
                    </div>
                </div>
              </aside>

              <section className="profile-form-panel">
                <div className="profile-section-heading">
                  <span>ACCOUNT</span>
                  <h2>Edit profile</h2>
                </div>
                <form className="profile-form" onSubmit={saveProfile}>
                  <div className="profile-form-grid">
                    <label>
                      Name 
                      <input required maxLength={80} value={form.name} onChange={(event) => updateField("name", event.target.value)} />
                    </label>
                    <label>
                      Email 
                      <input required type="email" maxLength={254} value={form.email} onChange={(event) => updateField("email", event.target.value)} />
                    </label>
                    <label className="profile-field-wide">
                      Role
                      <input maxLength={60} value={form.role} onChange={(event) => updateField("role", event.target.value)} placeholder="Developer" />
                    </label>
                    <label className="profile-field-wide">
                      Bio
                      <textarea rows={4} maxLength={500} value={form.bio} onChange={(event) => updateField("bio", event.target.value)} placeholder="Tell others a little about yourself." />
                    </label>
                    <label>
                      Location
                      <input maxLength={100} value={form.location} onChange={(event) => updateField("location", event.target.value)} placeholder="City, country" />
                    </label>
                    <label>
                      Website
                      <input maxLength={200} value={form.website} onChange={(event) => updateField("website", event.target.value)} placeholder="example.com" />
                    </label>
                  </div>
                  {error && <p className="profile-error" role="alert">{error}</p>}
                  {notice && <p className="profile-success" role="status">{notice}</p>}
                  <div className="profile-form-actions">
                    <span>{form.name.length}/80 characters</span>
                    <button className="button button-primary" type="submit" disabled={saving}>
                      <Save size={16} />
                      {saving ? "Saving…" : "Save changes"}
                    </button>
                  </div>
                </form>
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
