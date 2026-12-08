import "server-only";

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import type { WorkspaceRole } from "../ordering";
import { getDatabase } from "./database";
import { RequestError } from "./http";

export const workspaceCookie = "smartdine_workspace";
export const workspaceSessionSeconds = 12 * 60 * 60;

const hash = (value: string) => createHash("sha256").update(value).digest("hex");

function configuredPassword(role: WorkspaceRole) {
  const staff = process.env.SMARTDINE_STAFF_PASSWORD;
  const admin = process.env.SMARTDINE_ADMIN_PASSWORD;
  const password = role === "staff" ? staff : admin;

  if (!password || password.length < 16 || (staff && staff === admin)) return undefined;
  return password;
}

export function getWorkspaceRole(request: NextRequest): WorkspaceRole | null {
  const token = request.cookies.get(workspaceCookie)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;

  const session = getDatabase().prepare(`
    SELECT role, credential_hash FROM workspace_sessions
    WHERE token_hash = ? AND expires_at > ?
  `).get(hash(token), Date.now());

  if (session?.role !== "admin" && session?.role !== "staff") return null;
  const password = configuredPassword(session.role);
  return password && hash(password) === session.credential_hash ? session.role : null;
}

export function startWorkspaceSession(request: NextRequest, role: WorkspaceRole, password: string) {
  const configured = configuredPassword(role);
  if (!configured) {
    throw new RequestError(503, "Sign-in has not been configured for this workspace.");
  }

  const credentialHash = hash(configured);
  if (!timingSafeEqual(Buffer.from(hash(password)), Buffer.from(credentialHash))) {
    throw new RequestError(401, "The password is incorrect.");
  }

  const db = getDatabase();
  db.prepare("DELETE FROM workspace_sessions WHERE expires_at <= ?").run(Date.now());
  endWorkspaceSession(request);

  const token = randomBytes(32).toString("hex");
  db.prepare(`
    INSERT INTO workspace_sessions (token_hash, role, credential_hash, expires_at) VALUES (?, ?, ?, ?)
  `).run(hash(token), role, credentialHash, Date.now() + workspaceSessionSeconds * 1000);
  return token;
}

export function endWorkspaceSession(request: NextRequest) {
  const token = request.cookies.get(workspaceCookie)?.value;
  if (token && /^[a-f0-9]{64}$/.test(token)) {
    getDatabase().prepare("DELETE FROM workspace_sessions WHERE token_hash = ?").run(hash(token));
  }
}
