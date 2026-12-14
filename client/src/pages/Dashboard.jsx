import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

const emptyForm = { title: "", content: "", tags: "" };

export default function Dashboard() {
  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [aiLoading, setAiLoading] = useState(null);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const loadNotes = async () => {
    try {
      const { data } = await api.get("/notes");
      setNotes(data);
    } catch (err) {
      if (err.response?.status === 401) logout();
    }
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      content: form.content,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
    };
    if (editingId) await api.put(`/notes/${editingId}`, payload);
    else await api.post("/notes", payload);
    setForm(emptyForm);
    setEditingId(null);
    loadNotes();
  };

  const startEdit = (n) => {
    setEditingId(n._id);
    setForm({ title: n.title, content: n.content, tags: n.tags.join(", ") });
    window.scrollTo(0, 0);
  };

  const remove = async (id) => {
    await api.delete(`/notes/${id}`);
    loadNotes();
  };

  const askAI = async (id) => {
    setAiLoading(id);
    try {
      await api.post(`/notes/${id}/ai`);
      await loadNotes();
    } catch (err) {
      alert(err.response?.data?.message || "AI failed");
    }
    setAiLoading(null);
  };

  const filtered = notes.filter((n) =>
    (n.title + n.content + n.tags.join(" ")).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container">
      <header>
        <h1>Smart Notes</h1>
        <div>
          <span className="muted">Hi, {user.name} </span>
          <button className="ghost" onClick={logout}>Logout</button>
        </div>
      </header>

      <form className="card" onSubmit={handleSubmit}>
        <h3>{editingId ? "Edit note" : "New note"}</h3>
        <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <textarea placeholder="Write your note..." rows="4" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
        <input placeholder="Tags (comma separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
        <div className="row">
          <button type="submit">{editingId ? "Update" : "Add note"}</button>
          {editingId && (
            <button type="button" className="ghost" onClick={() => { setEditingId(null); setForm(emptyForm); }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <input className="search" placeholder="Search notes..." value={search} onChange={(e) => setSearch(e.target.value)} />

      <div className="grid">
        {filtered.map((n) => (
          <div className="card note" key={n._id}>
            <h3>{n.title}</h3>
            <p>{n.content}</p>
            {n.summary && <p className="summary">✨ {n.summary}</p>}
            <div className="tags">
              {n.tags.map((t) => <span key={t} className="tag">#{t}</span>)}
            </div>
            <div className="row">
              <button onClick={() => askAI(n._id)} disabled={aiLoading === n._id}>
                {aiLoading === n._id ? "Thinking..." : "✨ AI"}
              </button>
              <button className="ghost" onClick={() => startEdit(n)}>Edit</button>
              <button className="danger" onClick={() => remove(n._id)}>Delete</button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p className="muted">No notes yet.</p>}
      </div>
    </div>
  );
}