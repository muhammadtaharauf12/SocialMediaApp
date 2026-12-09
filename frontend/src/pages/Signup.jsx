import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout, { inputClass, buttonClass } from "../components/AuthLayout";
import { api, PATH } from "../api/client";
import { resetMe } from "../hooks/useFetch";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirm) {
      setError("Dono passwords same nahi hain");
      return;
    }

    setBusy(true);
    try {
      const { username, email, password } = form;
      await api(PATH.signup, { method: "POST", body: { username, email, password } });

      // Signup token nahi deta, isliye turant login kar dete hain
      const d = await api(PATH.login, { method: "POST", body: { email, password } });
      localStorage.setItem("token", d.token);
      resetMe();
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Apne doston se connect hone ke liye join karein."
      footer={<>Pehle se account hai? <Link to="/login" className="font-bold text-[#3f51d3] underline">Log in</Link></>}
    >
      <form onSubmit={submit} className="space-y-3">
        <input className={inputClass} placeholder="Username (3+ characters)" aria-label="Username" autoComplete="username" value={form.username} onChange={set("username")} required minLength={3} maxLength={30} />
        <input className={inputClass} type="email" placeholder="Email" aria-label="Email" autoComplete="email" value={form.email} onChange={set("email")} required />
        <input className={inputClass} type="password" placeholder="Password (6+ characters)" aria-label="Password" autoComplete="new-password" value={form.password} onChange={set("password")} required minLength={6} />
        <input className={inputClass} type="password" placeholder="Confirm password" aria-label="Confirm password" autoComplete="new-password" value={form.confirm} onChange={set("confirm")} required minLength={6} />

        {error && <p role="alert" className="text-[12px] text-[#b3261e]">{error}</p>}

        <button disabled={busy} className={buttonClass}>{busy ? "Please wait…" : "Sign up"}</button>
      </form>
    </AuthLayout>
  );
}