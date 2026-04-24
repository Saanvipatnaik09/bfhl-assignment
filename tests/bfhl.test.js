const { processHierarchies } = require("../src/processor");
const assert = require("assert");

// Test 1: Basic valid input
function testBasicValidInput() {
  const result = processHierarchies(["A->B", "A->C", "B->D"]);
  assert.strictEqual(result.hierarchies.length, 1);
  assert.strictEqual(result.hierarchies[0].root, "A");
  assert.strictEqual(result.hierarchies[0].depth, 3);
  console.log("✓ Basic valid input");
}

// Test 2: Multiple trees
function testMultipleTrees() {
  const result = processHierarchies(["A->B", "C->D"]);
  assert.strictEqual(result.hierarchies.length, 2);
  assert.strictEqual(result.summary.total_trees, 2);
  console.log("✓ Multiple trees");
}

// Test 3: Cycle detection
function testCycleDetection() {
  const result = processHierarchies(["A->B", "B->C", "C->A"]);
  assert.strictEqual(result.hierarchies.length, 1);
  assert.strictEqual(result.hierarchies[0].has_cycle, true);
  assert.strictEqual(result.summary.total_cycles, 1);
  console.log("✓ Cycle detection");
}

// Test 4: Duplicate edges
function testDuplicateEdges() {
  const result = processHierarchies(["A->B", "A->B", "A->C"]);
  assert.deepStrictEqual(result.duplicate_edges, ["A->B"]);
  console.log("✓ Duplicate edges");
}

// Test 5: Invalid entries
function testInvalidEntries() {
  const result = processHierarchies(["A->B", "invalid", "123", "A->", "->B"]);
  assert(result.invalid_entries.includes("invalid"));
  assert(result.invalid_entries.includes("123"));
  assert(result.invalid_entries.includes("A->"));
  assert(result.invalid_entries.includes("->B"));
  console.log("✓ Invalid entries");
}

// Test 6: Self-loop detection
function testSelfLoop() {
  const result = processHierarchies(["A->A"]);
  assert.strictEqual(result.invalid_entries.length, 1);
  assert(result.invalid_entries.includes("A->A"));
  console.log("✓ Self-loop detection");
}

// Test 7: User info present
function testUserInfo() {
  const result = processHierarchies(["A->B"]);
  assert.ok(result.user_id);
  assert.ok(result.email_id);
  assert.ok(result.college_roll_number);
  console.log("✓ User info present");
}

// Test 8: Largest tree identification
function testLargestTree() {
  const result = processHierarchies(["A->B", "B->C", "X->Y"]);
  assert.strictEqual(result.summary.largest_tree_root, "A");
  console.log("✓ Largest tree identification");
}

// Run all tests
try {
  testBasicValidInput();
  testMultipleTrees();
  testCycleDetection();
  testDuplicateEdges();
  testInvalidEntries();
  testSelfLoop();
  testUserInfo();
  testLargestTree();
  console.log("\n✅ All tests passed!");
} catch (err) {
  console.error("\n❌ Test failed:", err.message);
  process.exit(1);
}