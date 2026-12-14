import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";

const quotes = [
  "Great ideas deserve a place to live.",
  "Write it down. Make it real.",
  "Small notes, big breakthroughs.",
  "Clear mind, clear notes.",
  "Capture today. Build tomorrow.",
];

const floating = [
  "Think", "Write", "Create", "Focus", "Organize", "Remember", "Plan", "Dream",
];

export default function Auth({ mode }) {
  const isSignup = mode === "signup";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [quoteIndex, setQuoteIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setQuoteIndex((i) => (i + 1) % quotes.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post(`/auth/${mode}`, form);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="login-page">
      <div className="blob blob1"></div>
      <div className="blob blob2"></div>
      <div className="blob blob3"></div>

      {floating.map((word, i) => (
        <span
          key={word}
          className="float-word"
          style={{
            left: `${(i * 13 + 5) % 95}%`,
            animationDelay: `${i * 1.7}s`,
            animationDuration: `${12 + (i % 4) * 3}s`,
          }}
        >
          {word}
        </span>
      ))}

      <div className="login-content">
        <div className="login-left">
          <h1 className="brand"> ❤️ Smart Notes</h1>
          <p key={quoteIndex} className="quote">
            “{quotes[quoteIndex]}”
          </p>
          <p className="tagline">
            Your notes, summarized and organized by AI.
          </p>
        </div>

        <form className="login-card" onSubmit={handleSubmit}>
          <h2>{isSignup ? "Create account" : "Welcome back"}</h2>
          <p className="sub">
            {isSignup ? "Start capturing your ideas" : "Log in to your notes"}
          </p>
          {error && <p className="error">{error}</p>}
          {isSignup && (
            <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required />
          )}
          <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
          <input name="password" type="password" placeholder="Password (min 6)" value={form.password} onChange={handleChange} required />
          <button type="submit">{isSignup ? "Sign up" : "Log in"}</button>
          <p className="switch">
            {isSignup ? "Already have an account? " : "New here? "}
            <Link to={isSignup ? "/login" : "/signup"}>
              {isSignup ? "Log in" : "Sign up"}
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}