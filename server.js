const http = require("http");
const fs = require("fs");
const path = require("path");
const { processHierarchies } = require("./src/processor");

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");

/**
 * Send JSON response with CORS headers
 */
function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(body),
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(body);
}

/**
 * Read and parse request body
 */
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      // Limit body size to 1MB
      if (body.length > 1e6) {
        reject(new Error("Request body too large"));
      }
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

/**
 * Serve static files from public directory
 */
function serveStatic(req, res) {
  // Prevent directory traversal
  const safePath = req.url.split("?")[0].replace(/\\/g, "/");
  if (safePath.includes("..")) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  const file = safePath === "/" ? "index.html" : safePath.replace(/^\//, "");
  const filePath = path.join(PUBLIC_DIR, file);

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }

    const ext = path.extname(filePath);
    const types = {
      ".html": "text/html",
      ".css": "text/css",
      ".js": "text/javascript",
      ".json": "application/json"
    };

    res.writeHead(200, { "Content-Type": types[ext] || "text/plain" });
    res.end(content);
  });
}

// Create HTTP server
const server = http.createServer(async (req, res) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    sendJson(res, 204, {});
    return;
  }

  // POST /bfhl - Process hierarchy edges
  if (req.url === "/bfhl" && req.method === "POST") {
    try {
      const body = await readBody(req);
      const parsed = JSON.parse(body);

      // Validate request structure
      if (!parsed || typeof parsed !== "object") {
        sendJson(res, 400, { error: "Invalid request body" });
        return;
      }

      if (!Array.isArray(parsed.data)) {
        sendJson(res, 400, { error: "data must be an array" });
        return;
      }

      // Process and return hierarchy data
      const result = processHierarchies(parsed.data);
      sendJson(res, 200, result);
    } catch (err) {
      if (err.message === "Request body too large") {
        sendJson(res, 413, { error: "Payload too large" });
      } else if (err instanceof SyntaxError) {
        sendJson(res, 400, { error: "Invalid JSON request" });
      } else {
        sendJson(res, 500, { error: "Internal server error" });
      }
    }
    return;
  }

  // GET requests - serve static files
  if (req.method === "GET") {
    serveStatic(req, res);
    return;
  }

  // Method not allowed
  sendJson(res, 405, { error: "Method not allowed" });
});

// Start server
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📋 POST /bfhl with edge data like ["A->B", "B->C"]`);
});
