const $ = id => document.getElementById(id);
const editor = $("editor"), login = $("login");
let token = "", projects = [];
async function api(path, method = "GET", body) {
  const r = await fetch("/api/admin" + path, { method, headers: { "Content-Type": "application/json", "x-csrf-token": token }, body: body && JSON.stringify(body) });
  const data = r.status === 204 ? null : await r.json().catch(() => null);
  if (r.status === 401 && path !== "/login") show(false);
  if (!r.ok) throw new Error(data?.message || "Request failed (" + r.status + ")");
  return data;
}
const run = fn => async e => { e?.preventDefault(); $("status").textContent = ""; try { await fn(e); } catch (err) { $("status").textContent = err.message; } };
function show(on) { $("app").hidden = !on; login.hidden = on; }
function item(text, actions) {
  const li = document.createElement("li"); li.textContent = text + "\n";
  for (const [label, fn] of actions) { const b = document.createElement("button"); b.textContent = label; b.onclick = run(fn); li.append(b); }
  return li;
}
function drawProjects() {
  const q = $("search").value.toLowerCase();
  $("projects").replaceChildren(...projects.filter(p => (p.title + p.tags).toLowerCase().includes(q)).map(p => item(
    `${p.title} · ${p.published ? "Published" : "Draft"}${p.featured ? " · Featured" : ""}`, [
      ["Edit", () => { for (const el of editor.elements) if (el.name) el.type === "checkbox" ? el.checked = !!p[el.name] : el.value = p[el.name] ?? ""; editor.scrollIntoView(); }],
      ["Delete", async () => { if (confirm("Delete " + p.title + "?")) { await api("/projects/" + p.id, "DELETE"); editor.reset(); editor.elements.id.value = ""; await load(); } }]])));
}
async function load() {
  const [list, messages] = await Promise.all([api("/projects"), api("/messages")]);
  projects = list; show(true); drawProjects();
  $("stats").textContent = `${list.length} projects · ${list.filter(p => p.published).length} published · ${messages.length} messages`;
  $("messages").replaceChildren(...messages.map(m => item(`${m.subject}\n${m.name} <${m.email}>\n${m.message}`,
    [["Delete", async () => { if (confirm("Delete this message?")) { await api("/messages/" + m.id, "DELETE"); await load(); } }]])));
}
login.onsubmit = run(async () => { token = (await api("/login", "POST", Object.fromEntries(new FormData(login)))).csrfToken; login.reset(); await load(); });
editor.onsubmit = run(async () => {
  const data = Object.fromEntries(new FormData(editor)), id = data.id;
  data.featured = editor.elements.featured.checked; data.published = editor.elements.published.checked;
  await api("/projects" + (id ? "/" + id : ""), id ? "PUT" : "POST", data);
  editor.reset(); editor.elements.id.value = ""; await load();
});
editor.onreset = () => { editor.elements.id.value = ""; };
$("search").oninput = drawProjects;
$("logout").onclick = run(async () => { await api("/logout", "POST"); token = ""; $("projects").replaceChildren(); $("messages").replaceChildren(); show(false); });
api("/session").then(d => { token = d.csrfToken; return load(); }).catch(() => show(false));
