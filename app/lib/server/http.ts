import "server-only";

import { NextRequest, NextResponse } from "next/server";

export class RequestError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

export function requestFailure(error: unknown) {
  if (error instanceof RequestError) return json({ error: error.message }, error.status);
  console.error("SmartDine request failed", error);
  return json({ error: "Something went wrong. Please try again." }, 500);
}

export async function readJson(request: NextRequest): Promise<Record<string, unknown>> {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    throw new RequestError(403, "This request must come from SmartDine.");
  }

  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    throw new RequestError(415, "Send application/json.");
  }

  const reader = request.body?.getReader();
  if (!reader) throw new RequestError(400, "The request is empty.");

  const decoder = new TextDecoder();
  let body = "";
  let size = 0;

  while (true) {
    const chunk = await reader.read();
    if (chunk.done) break;
    size += chunk.value.byteLength;
    if (size > 16_384) {
      await reader.cancel();
      throw new RequestError(413, "The request is too large.");
    }
    body += decoder.decode(chunk.value, { stream: true });
  }

  let value: unknown;
  try {
    value = JSON.parse(body + decoder.decode());
  } catch {
    throw new RequestError(400, "The request is not valid JSON.");
  }

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new RequestError(400, "The request must contain an object.");
  }
  return value as Record<string, unknown>;
}

export function cookieOptions(request: NextRequest, path: string, maxAge: number) {
  const localHost = ["localhost", "127.0.0.1", "[::1]"].includes(request.nextUrl.hostname);

  return {
    path,
    maxAge,
    httpOnly: true,
    sameSite: "strict" as const,
    secure: request.nextUrl.protocol === "https:" || (process.env.NODE_ENV === "production" && !localHost),
  };
}
