module.exports = [
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/node:stream [external] (node:stream, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),
"[externals]/path [external] (path, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),
"[project]/app/api/[...path]/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "DELETE",
    ()=>DELETE,
    "GET",
    ()=>GET,
    "PATCH",
    ()=>PATCH,
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/headers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
;
;
const SESSION_COOKIE = "taskmate_session";
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;
const MAX_BODY_BYTES = 16 * 1024;
function jsonError(message, status) {
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        message
    }, {
        status,
        headers: {
            "Cache-Control": "no-store"
        }
    });
}
async function readLimitedBody(request) {
    const contentLength = Number(request.headers.get("content-length"));
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
        return null;
    }
    const reader = request.body?.getReader();
    if (!reader) return "";
    const chunks = [];
    let totalBytes = 0;
    while(true){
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
    for (const chunk of chunks){
        bodyBytes.set(chunk, offset);
        offset += chunk.byteLength;
    }
    return new TextDecoder().decode(bodyBytes);
}
function isAllowedEndpoint(path, method) {
    const endpoint = path.join("/");
    if ((endpoint === "login" || endpoint === "register" || endpoint === "logout") && method === "POST") {
        return true;
    }
    if (endpoint === "user" && method === "GET") return true;
    if (endpoint === "tasks" && (method === "GET" || method === "POST")) return true;
    if (endpoint === "ai/plan" && method === "POST") return true;
    return /^tasks\/\d+$/.test(endpoint) && (method === "PATCH" || method === "DELETE");
}
function isSameOriginRequest(request, originHeader) {
    if (!originHeader) return false;
    let origin;
    try {
        origin = new URL(originHeader);
    } catch  {
        return false;
    }
    if (origin.protocol !== "http:" && origin.protocol !== "https:" || origin.origin !== originHeader) {
        return false;
    }
    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0].trim();
    const requestHost = forwardedHost || request.headers.get("host");
    const forwardedProtocol = request.headers.get("x-forwarded-proto")?.split(",")[0].trim();
    const requestProtocol = forwardedProtocol ? `${forwardedProtocol.toLowerCase()}:` : new URL(request.url).protocol;
    return requestHost !== null && origin.host.toLowerCase() === requestHost.toLowerCase() && origin.protocol === requestProtocol;
}
async function handle(request, context) {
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
    const cookieStore = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cookies"])();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    const isPublicEndpoint = path[0] === "login" || path[0] === "register";
    if (!isPublicEndpoint && !token) {
        return jsonError("Unauthenticated.", 401);
    }
    const expectsJsonBody = method === "PATCH" || method === "POST" && path[0] !== "logout";
    if (expectsJsonBody && request.headers.get("content-type")?.split(";")[0] !== "application/json") {
        return jsonError("Content-Type must be application/json.", 415);
    }
    let body;
    if (method !== "GET") {
        const limitedBody = await readLimitedBody(request);
        if (limitedBody === null) {
            return jsonError("Request body is too large.", 413);
        }
        body = limitedBody;
        if (body) {
            try {
                JSON.parse(body);
            } catch  {
                return jsonError("Request body must be valid JSON.", 400);
            }
        }
    }
    const apiBase = process.env.API_URL ?? (("TURBOPACK compile-time truthy", 1) ? "http://127.0.0.1:8000" : "TURBOPACK unreachable");
    if (!apiBase) {
        return jsonError("The API service is not configured.", 503);
    }
    let backendResponse;
    try {
        backendResponse = await fetch(new URL(`/api/${path.join("/")}`, apiBase), {
            method,
            headers: {
                Accept: "application/json",
                ...body ? {
                    "Content-Type": "application/json"
                } : {},
                ...token ? {
                    Authorization: `Bearer ${token}`
                } : {}
            },
            ...body ? {
                body
            } : {},
            cache: "no-store",
            signal: AbortSignal.timeout(15_000)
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
        const response = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"](null, {
            status: 204,
            headers: {
                "Cache-Control": "no-store"
            }
        });
        if (path[0] === "logout") response.cookies.delete(SESSION_COOKIE);
        return response;
    }
    const responseBody = await backendResponse.text();
    const contentType = backendResponse.headers.get("content-type") ?? "application/json";
    const response = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"](responseBody, {
        status: backendResponse.status,
        headers: {
            "Cache-Control": "no-store",
            "Content-Type": contentType
        }
    });
    if ((path[0] === "login" || path[0] === "register") && backendResponse.ok) {
        let payload;
        try {
            payload = JSON.parse(responseBody);
        } catch  {
            return jsonError("The API returned an invalid authentication response.", 502);
        }
        if (typeof payload.token !== "string" || !payload.token || !payload.user) {
            return jsonError("The API returned an invalid authentication response.", 502);
        }
        const authenticatedResponse = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            user: payload.user
        }, {
            status: backendResponse.status,
            headers: {
                "Cache-Control": "no-store"
            }
        });
        authenticatedResponse.cookies.set(SESSION_COOKIE, payload.token, {
            httpOnly: true,
            secure: ("TURBOPACK compile-time value", "development") === "production",
            sameSite: "lax",
            path: "/",
            maxAge: SESSION_TTL_SECONDS
        });
        return authenticatedResponse;
    }
    return response;
}
const GET = handle;
const POST = handle;
const PATCH = handle;
const DELETE = handle;
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__0mi3b4-kqc_7p._.js.map