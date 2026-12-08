import { randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import { cookieOptions, json, readJson, requestFailure, RequestError } from "../../lib/server/http";
import { getCustomerOrders, getMenu, placeOrder } from "../../lib/server/restaurant";

const guestCookie = "smartdine_guest";
const guestSessionSeconds = 7 * 24 * 60 * 60;

function getToken(request: NextRequest) {
  const token = request.cookies.get(guestCookie)?.value;
  return token && /^[a-f0-9]{64}$/.test(token) ? token : null;
}

export function GET(request: NextRequest) {
  try {
    const token = getToken(request);
    const response = json({ menu: getMenu(), orders: token ? getCustomerOrders(token) : [] });
    if (!token) {
      response.cookies.set(
        guestCookie,
        randomBytes(32).toString("hex"),
        cookieOptions(request, "/api/ordering", guestSessionSeconds),
      );
    }
    return response;
  } catch (error) {
    return requestFailure(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = getToken(request);
    if (!token) throw new RequestError(409, "Your ordering session expired. Review your cart and try again.");
    const body = await readJson(request);
    const result = placeOrder(body, token);
    return json({ order: result.order }, result.created ? 201 : 200);
  } catch (error) {
    return requestFailure(error);
  }
}
