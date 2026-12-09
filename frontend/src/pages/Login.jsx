import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout, { inputClass, buttonClass } from "../components/AuthLayout";
import { api, PATH } from "../api/client";
import { resetMe } from "../hooks/useFetch";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const d = await api(PATH.login, { method: "POST", body: form });
      localStorage.setItem("token", d.token);
      resetMe();                       // purana user cache saaf
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to see what’s new."
      footer={<>Account nahi hai? <Link to="/signup" className="font-bold text-[#3f51d3] underline">Sign up</Link></>}
    >
      <form onSubmit={submit} className="space-y-3">
        <input className={inputClass} type="email" placeholder="Email" aria-label="Email" autoComplete="email" value={form.email} onChange={set("email")} required />
        <input className={inputClass} type="password" placeholder="Password" aria-label="Password" autoComplete="current-password" value={form.password} onChange={set("password")} required />

        {error && <p role="alert" className="text-[12px] text-[#b3261e]">{error}</p>}

        <button disabled={busy} className={buttonClass}>{busy ? "Please wait…" : "Log in"}</button>
      </form>
    </AuthLayout>
  );
}