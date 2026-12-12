import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const SESSION_COOKIE = "taskmate_session";
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;
const MAX_BODY_BYTES = 16 * 1024;

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

type AuthResponse = {
  token?: unknown;
  user?: unknown;
};

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json(
    { message },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

async function readLimitedBody(request: Request): Promise<string | null> {
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return null;
  }

  const reader = request.body?.getReader();
  if (!reader) return "";

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    totalBytes += value.byteLength;
    if (totalBytes > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }

    chunks.push(value);
  }

  const bodyBytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bodyBytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return new TextDecoder().decode(bodyBytes);
}

function isAllowedEndpoint(path: string[], method: string): boolean {
  const endpoint = path.join("/");

  if ((endpoint === "login" || endpoint === "register" || endpoint === "logout") && method === "POST") {
    return true;
  }
  if (endpoint === "user" && method === "GET") return true;
  if (endpoint === "tasks" && (method === "GET" || method === "POST")) return true;
  if (endpoint === "ai/plan" && method === "POST") return true;
  return /^tasks\/\d+$/.test(endpoint) && (method === "PATCH" || method === "DELETE");
}

function isSameOriginRequest(request: Request, originHeader: string | null): boolean {
  if (!originHeader) return false;

  let origin: URL;
  try {
    origin = new URL(originHeader);
  } catch {
    return false;
  }

  if ((origin.protocol !== "http:" && origin.protocol !== "https:") || origin.origin !== originHeader) {
    return false;
  }

  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0].trim();
  const requestHost = forwardedHost || request.headers.get("host");
  const forwardedProtocol = request.headers.get("x-forwarded-proto")?.split(",")[0].trim();
  const requestProtocol = forwardedProtocol
    ? `${forwardedProtocol.toLowerCase()}:`
    : new URL(request.url).protocol;

  return requestHost !== null
    && origin.host.toLowerCase() === requestHost.toLowerCase()
    && origin.protocol === requestProtocol;
}

async function handle(request: Request, context: RouteContext): Promise<NextResponse> {
  const { path } = await context.params;
  const method = request.method.toUpperCase();

  if (!isAllowedEndpoint(path, method)) {
    return jsonError("Not found.", 404);
  }

  if (method !== "GET") {
    if (!isSameOriginRequest(request, request.headers.get("origin"))) {
      return jsonError("Cross-origin requests are not allowed.", 403);
    }
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const isPublicEndpoint = path[0] === "login" || path[0] === "register";
  if (!isPublicEndpoint && !token) {
    return jsonError("Unauthenticated.", 401);
  }

  const expectsJsonBody = method === "PATCH" || (method === "POST" && path[0] !== "logout");
  if (expectsJsonBody && request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return jsonError("Content-Type must be application/json.", 415);
  }

  let body: string | undefined;
  if (method !== "GET") {
    const limitedBody = await readLimitedBody(request);
    if (limitedBody === null) {
      return jsonError("Request body is too large.", 413);
    }
    body = limitedBody;
    if (body) {
      try {
        JSON.parse(body);
      } catch {
        return jsonError("Request body must be valid JSON.", 400);
      }
    }
  }

  const apiBase = process.env.API_URL
    ?? (process.env.NODE_ENV === "development" ? "http://127.0.0.1:8000" : undefined);
  if (!apiBase) {
    return jsonError("The API service is not configured.", 503);
  }

  let backendResponse: Response;
  try {
    backendResponse = await fetch(new URL(`/api/${path.join("/")}`, apiBase), {
      method,
      headers: {
        Accept: "application/json",
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body } : {}),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch (error) {
    console.error("API proxy request failed.", error);
    return jsonError("The API service is temporarily unavailable.", 502);
  }

  if (backendResponse.status === 401) {
    const response = jsonError("Unauthenticated.", 401);
    response.cookies.delete(SESSION_COOKIE);
    return response;
  }

  if (backendResponse.status === 204) {
    const response = new NextResponse(null, {
      status: 204,
      headers: { "Cache-Control": "no-store" },
    });
    if (path[0] === "logout") response.cookies.delete(SESSION_COOKIE);
    return response;
  }

  const responseBody = await backendResponse.text();
  const contentType = backendResponse.headers.get("content-type") ?? "application/json";
  const response = new NextResponse(responseBody, {
    status: backendResponse.status,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": contentType,
    },
  });

  if ((path[0] === "login" || path[0] === "register") && backendResponse.ok) {
    let payload: AuthResponse;
    try {
      payload = JSON.parse(responseBody) as AuthResponse;
    } catch {
      return jsonError("The API returned an invalid authentication response.", 502);
    }

    if (typeof payload.token !== "string" || !payload.token || !payload.user) {
      return jsonError("The API returned an invalid authentication response.", 502);
    }

    const authenticatedResponse = NextResponse.json({ user: payload.user }, {
      status: backendResponse.status,
      headers: { "Cache-Control": "no-store" },
    });
    authenticatedResponse.cookies.set(SESSION_COOKIE, payload.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });
    return authenticatedResponse;
  }

  return response;
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const DELETE = handle;
