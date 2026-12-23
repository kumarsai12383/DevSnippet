import { useState } from "react";
import { ArrowRight, LockKeyhole, Mail, UserRound } from "lucide-react";
import { EyeInvisibleOutlined, EyeTwoTone } from "@ant-design/icons";
import { Button, Input, Space } from "antd";
import logo from "../assests/logo.svg";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(form);
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to create your account. Check that the API is running.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <Link to="/login" className="brand auth-brand">
        <img className="logo-mark" src={logo} alt="" />
        <span>DevSnippet</span>
        <span className="version-tag">v1.0</span>
      </Link>
      <section className="auth-panel register-panel">
        <div className="eyebrow">
          <span className="eyebrow-line" /> START WITH A CLEAN SLATE
        </div>
        <h1>
          Build your
          <br />
          <span>second brain.</span>
        </h1>
        <p className="auth-intro">
          One home for the snippets and fixes that save you time.
        </p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="name">Your name</label>
          <div className="input-wrap">
            <UserRound size={17} />
            <input
              id="name"
              autoComplete="name"
              placeholder="Alex Morgan"
              required
              maxLength={80}
              value={form.name}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
            />
          </div>
          <label htmlFor="email">Email address</label>
          <div className="input-wrap">
            <Mail size={17} />
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@work.com"
              required
              value={form.email}
              onChange={(event) =>
                setForm({ ...form, email: event.target.value })
              }
            />
          </div>
          <label htmlFor="password">
            Password <span className="label-hint">8 characters minimum</span>
          </label>
          <div className="input-wrap">
            <LockKeyhole size={17} />
            <Input.Password
              id="password"
              autoComplete="new-password"
              placeholder="Create a strong password"
              minLength={8}
              required
              value={form.password}
              onChange={(event) =>
                setForm({ ...form, password: event.target.value })
              }
              iconRender={(visible) =>
                visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
              }
            />
          </div>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button
            className="button button-primary auth-submit"
            type="submit"
            disabled={submitting}
          >
            {submitting ? "Creating account…" : "Create your vault"}{" "}
            <ArrowRight size={17} />
          </button>
        </form>
        <p className="auth-switch">
          Already have an account?{" "}
          <Link to="/login">
            Sign in <ArrowRight size={14} />
          </Link>
        </p>
        <div className="auth-foot">
          <span>6 STARTER SNIPPETS INCLUDED</span>
          <span>YOUR DATA STAYS YOURS</span>
        </div>
      </section>
      <div className="auth-side-note">
        <span>00</span> Start collecting the things worth keeping.
      </div>
    </main>
  );
}
