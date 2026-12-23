import { useState } from "react";
import logo from "../assests/logo.svg";
import { EyeInvisibleOutlined, EyeTwoTone } from "@ant-design/icons";
import { Button, Input, Space } from "antd";
import { ArrowRight, LockKeyhole, Mail } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(form);
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to sign in. Check that the API is running.",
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
      <section className="auth-panel">
        <div className="eyebrow">
          <span className="eyebrow-line" /> YOUR DEVELOPER VAULT
        </div>
        <h1>
          Good to have
          <br />
          you <span>back.</span>
        </h1>
        <p className="auth-intro">
          Sign in to pick up right where your best fixes live.
        </p>
        <form className="auth-form" onSubmit={handleSubmit}>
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
          <label htmlFor="password">Password</label>
          <div className="input-wrap">
            <LockKeyhole size={17} />
            <Input.Password
              id="password"
              autoComplete="current-password"
              placeholder="••••••••"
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
            {submitting ? "Signing in…" : "Sign in"} <ArrowRight size={17} />
          </button>
        </form>
        <p className="auth-switch">
          New to the vault?{" "}
          <Link to="/register">
            Create an account <ArrowRight size={14} />
          </Link>
        </p>
        <div className="auth-foot">
          <span>PRIVATE BY DEFAULT</span>
          <span>BUILT FOR THE LONG RUN</span>
        </div>
      </section>
      <div className="auth-side-note">
        <span>01</span> Keep the fixes you had to learn twice.
      </div>
    </main>
  );
}
