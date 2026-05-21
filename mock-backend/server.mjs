import { createServer } from "node:http";
import { randomUUID } from "node:crypto";

const PORT = Number(process.env.MOCK_PORT ?? 4000);

const USERS = [
  {
    id: "u_1",
    email: "student@demo.dev",
    password: "demo1234",
    userType: "student",
    name: "Demo Student",
  },
  {
    id: "u_2",
    email: "teacher@demo.dev",
    password: "demo1234",
    userType: "teacher",
    name: "Demo Teacher",
  },
];

const sessions = new Map();

function json(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

function getBearer(req) {
  const h = req.headers["authorization"];
  if (!h || Array.isArray(h)) return null;
  const m = /^Bearer (.+)$/.exec(h);
  return m ? m[1] : null;
}

function requireAuth(req, res) {
  const token = getBearer(req);
  const session = token ? sessions.get(token) : null;
  if (!session) {
    json(res, 401, { error: "Unauthorized" });
    return null;
  }
  const user = USERS.find((u) => u.id === session.userId);
  if (!user) {
    json(res, 401, { error: "Unauthorized" });
    return null;
  }
  return { token, user };
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);

  console.log(`[mock-backend] ${req.method} ${url.pathname}`);

  if (req.method === "POST" && url.pathname === "/auth/login") {
    let body;
    try {
      body = await readBody(req);
    } catch {
      return json(res, 400, { error: "Invalid JSON" });
    }
    const user = USERS.find(
      (u) => u.email === body.email && u.password === body.password
    );
    if (!user) return json(res, 401, { error: "Invalid credentials" });

    const token = randomUUID();
    const refresh_token = randomUUID();
    sessions.set(token, { userId: user.id });

    return json(res, 200, {
      token,
      refresh_token,
      User: {
        id: user.id,
        email: user.email,
        userType: user.userType,
        name: user.name,
      },
    });
  }

  if (req.method === "POST" && url.pathname === "/auth/logout") {
    const auth = requireAuth(req, res);
    if (!auth) return;
    sessions.delete(auth.token);
    return json(res, 200, { ok: true });
  }

  if (req.method === "GET" && url.pathname === "/user") {
    const auth = requireAuth(req, res);
    if (!auth) return;
    return json(res, 200, {
      data: {
        id: auth.user.id,
        email: auth.user.email,
        userType: auth.user.userType,
        name: auth.user.name,
      },
    });
  }

  if (req.method === "PATCH" && url.pathname === "/user/type") {
    const auth = requireAuth(req, res);
    if (!auth) return;
    let body;
    try {
      body = await readBody(req);
    } catch {
      return json(res, 400, { error: "Invalid JSON" });
    }
    const next = body.userType;
    if (!["student", "teacher", "training_center"].includes(next)) {
      return json(res, 400, { error: "Invalid userType" });
    }
    auth.user.userType = next;
    return json(res, 200, { id: auth.user.id, userType: next });
  }

  json(res, 404, { error: "Not found" });
});

server.listen(PORT, () => {
  console.log(`[mock-backend] listening on http://localhost:${PORT}`);
  console.log(`[mock-backend] try: student@demo.dev / demo1234`);
});
