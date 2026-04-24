/**
 * BFHL - Bajaj Finserv Health Limited
 * Hierarchy Processor
 * 
 * Processes edge relationships (A->B) into tree structures
 * Detects cycles, duplicates, and invalid entries
 * 
 * @author - Saanvi Patnaik
 * @assignment - SRM Full Stack Challenge
 */

const USER_ID = process.env.USER_ID || "saanvipatnaik_17092005";
const EMAIL_ID = process.env.EMAIL_ID || "sp8571@srmist.edu.in";
const COLLEGE_ROLL_NUMBER = process.env.COLLEGE_ROLL_NUMBER || "RA2311003010057";

// Valid edge pattern: uppercase letter -> uppercase letter
const EDGE_PATTERN = /^[A-Z]->[A-Z]$/;

/**
 * Main processing function
 * @param {string[]} data - Array of edge strings (e.g., ["A->B", "B->C"])
 * @returns {object} - Processed hierarchy result
 */
function processHierarchies(data) {
  const invalid_entries = [];
  const duplicate_edges = [];
  const duplicateSeen = new Set();
  const edgeSeen = new Set();
  const childToParent = new Map();
  const nodes = new Map();
  const children = new Map();
  const graph = new Map();

  function addNode(node, index) {
    if (!nodes.has(node)) nodes.set(node, { index, parents: new Set() });
    nodes.get(node).index = Math.min(nodes.get(node).index, index);
    if (!graph.has(node)) graph.set(node, new Set());
  }

  data.forEach((raw, index) => {
    const entry = String(raw ?? "").trim();

    if (!EDGE_PATTERN.test(entry)) {
      invalid_entries.push(entry);
      return;
    }

    const [parent, child] = entry.split("->");

    if (parent === child) {
      invalid_entries.push(entry);
      return;
    }

    if (edgeSeen.has(entry)) {
      if (!duplicateSeen.has(entry)) {
        duplicateSeen.add(entry);
        duplicate_edges.push(entry);
      }
      return;
    }

    edgeSeen.add(entry);

    if (childToParent.has(child)) return;

    childToParent.set(child, parent);
    addNode(parent, index);
    addNode(child, index);

    if (!children.has(parent)) children.set(parent, []);
    children.get(parent).push(child);
    nodes.get(child).parents.add(parent);

    graph.get(parent).add(child);
    graph.get(child).add(parent);
  });

  function getComponents() {
    const sorted = [...nodes.keys()].sort((a, b) => nodes.get(a).index - nodes.get(b).index || a.localeCompare(b));
    const seen = new Set();
    const components = [];

    for (const start of sorted) {
      if (seen.has(start)) continue;

      const stack = [start];
      const component = [];
      seen.add(start);

      while (stack.length) {
        const node = stack.pop();
        component.push(node);

        for (const next of graph.get(node) || []) {
          if (!seen.has(next)) {
            seen.add(next);
            stack.push(next);
          }
        }
      }

      components.push(component);
    }

    return components;
  }

  function hasCycle(component) {
    const componentSet = new Set(component);
    const visited = new Set();
    const active = new Set();

    function dfs(node) {
      if (active.has(node)) return true;
      if (visited.has(node)) return false;

      visited.add(node);
      active.add(node);

      for (const child of children.get(node) || []) {
        if (componentSet.has(child) && dfs(child)) return true;
      }

      active.delete(node);
      return false;
    }

    return component.some(dfs);
  }

  function makeTree(root) {
    const tree = {};
    for (const child of (children.get(root) || []).sort()) {
      tree[child] = makeTree(child);
    }
    return tree;
  }

  function depth(root) {
    const kids = children.get(root) || [];
    if (!kids.length) return 1;
    return 1 + Math.max(...kids.map(depth));
  }

  const hierarchies = [];

  for (const component of getComponents()) {
    const roots = component
      .filter(node => nodes.get(node).parents.size === 0)
      .sort((a, b) => nodes.get(a).index - nodes.get(b).index || a.localeCompare(b));

    const root = roots[0] || [...component].sort()[0];

    if (hasCycle(component)) {
      hierarchies.push({
        root,
        tree: {},
        has_cycle: true
      });
    } else {
      hierarchies.push({
        root,
        tree: { [root]: makeTree(root) },
        depth: depth(root)
      });
    }
  }

  const trees = hierarchies.filter(h => !h.has_cycle);
  const largest = trees
    .slice()
    .sort((a, b) => b.depth - a.depth || a.root.localeCompare(b.root))[0];

  return {
    user_id: USER_ID,
    email_id: EMAIL_ID,
    college_roll_number: COLLEGE_ROLL_NUMBER,
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary: {
      total_trees: trees.length,
      total_cycles: hierarchies.length - trees.length,
      largest_tree_root: largest ? largest.root : ""
    }
  };
}

module.exports = { processHierarchies };
