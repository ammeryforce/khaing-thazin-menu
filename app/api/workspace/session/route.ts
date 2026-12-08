import type { NextRequest } from "next/server";
import { cookieOptions, json, readJson, requestFailure, RequestError } from "../../../lib/server/http";
import {
  endWorkspaceSession,
  startWorkspaceSession,
  workspaceCookie,
  workspaceSessionSeconds,
} from "../../../lib/server/workspace-session";

export async function POST(request: NextRequest) {
  try {
    const { action, role, password } = await readJson(request);
    if (action === "signOut") {
      endWorkspaceSession(request);
      const response = json({ signedOut: true });
      response.cookies.set(workspaceCookie, "", cookieOptions(request, "/api/workspace", 0));
      return response;
    }

    if ((role !== "staff" && role !== "admin") || typeof password !== "string" || password.length > 256) {
      throw new RequestError(400, "Enter a valid workspace password.");
    }
    const token = startWorkspaceSession(request, role, password);
    const response = json({ role });
    response.cookies.set(
      workspaceCookie,
      token,
      cookieOptions(request, "/api/workspace", workspaceSessionSeconds),
    );
    return response;
  } catch (error) {
    return requestFailure(error);
  }
}
