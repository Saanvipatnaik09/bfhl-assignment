const input = document.getElementById("input");
const button = document.getElementById("submit");
const statusEl = document.getElementById("status");
const summary = document.getElementById("summary");
const trees = document.getElementById("trees");
const raw = document.getElementById("raw");

function parseInput(text) {
  return text
    .split(/[\n,]+/)
    .map(x => x.trim())
    .filter(Boolean);
}

function renderTree(obj) {
  const entries = Object.entries(obj);
  if (!entries.length) return "<p>Cycle detected. Tree is empty.</p>";

  return "<ul>" + entries.map(([key, value]) => {
    return `<li><b>${key}</b>${renderTree(value)}</li>`;
  }).join("") + "</ul>";
}

button.addEventListener("click", async () => {
  statusEl.textContent = "Loading...";

  try {
    const res = await fetch("/bfhl", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: parseInput(input.value) })
    });

    const data = await res.json();

    if (!res.ok) throw new Error(data.error || "API failed");

    summary.innerHTML = `
      <div class="card"><b>Total trees:</b> ${data.summary.total_trees}</div>
      <div class="card"><b>Total cycles:</b> ${data.summary.total_cycles}</div>
      <div class="card"><b>Largest tree root:</b> ${data.summary.largest_tree_root}</div>
      <div class="card"><b>Invalid:</b> ${data.invalid_entries.join(", ") || "None"}</div>
      <div class="card"><b>Duplicates:</b> ${data.duplicate_edges.join(", ") || "None"}</div>
    `;

    trees.innerHTML = data.hierarchies.map(h => `
      <div class="card">
        <h3>Root: ${h.root}</h3>
        <p>${h.has_cycle ? "Cycle detected" : `Depth: ${h.depth}`}</p>
        ${renderTree(h.tree)}
      </div>
    `).join("");

    raw.textContent = JSON.stringify(data, null, 2);
    statusEl.textContent = "Done";
  } catch (err) {
    statusEl.textContent = err.message;
  }
});
