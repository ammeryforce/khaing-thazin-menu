import type { NextRequest } from "next/server";
import { json, readJson, requestFailure, RequestError } from "../../lib/server/http";
import { getMenu, getSalesSummary, getWorkspaceOrders, updateMenuItem, updateOrder } from "../../lib/server/restaurant";
import { getWorkspaceRole } from "../../lib/server/workspace-session";

export function GET(request: NextRequest) {
  try {
    const role = getWorkspaceRole(request);
    if (!role) throw new RequestError(401, "Sign in to view the workspace.");

    const admin = request.nextUrl.searchParams.get("view") === "admin";
    if (admin && role !== "admin") throw new RequestError(403, "Sign in with the admin password.");

    return json({
      role,
      orders: getWorkspaceOrders(),
      menu: admin ? getMenu() : [],
      sales: admin ? getSalesSummary() : [],
    });
  } catch (error) {
    return requestFailure(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await readJson(request);
    const role = getWorkspaceRole(request);
    if (!role) throw new RequestError(401, "Sign in to update the workspace.");

    if (body.action === "menu") {
      if (role !== "admin") throw new RequestError(403, "Only admins can edit the menu.");
      updateMenuItem(body);
    } else {
      updateOrder(body);
    }
    return json({ saved: true });
  } catch (error) {
    return requestFailure(error);
  }
}
