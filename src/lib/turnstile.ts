const TURNSTILE_VERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TURNSTILE_TOKEN_MAX_LENGTH = 2048;
const VERIFICATION_ERROR = "Verification failed. Please try again.";
const GENERIC_ERROR = "Unable to send your message. Please try again later.";

function jsonError(message: string, status: number) {
  return Response.json({ ok: false, error: message }, { status });
}

function normalizeHostname(value: string | null | undefined): string {
  if (!value) return "";
  let hostname = value.trim().toLowerCase();
  hostname = hostname.replace(/^https?:\/\//, "");
  hostname = hostname.split("/")[0] ?? "";
  hostname = hostname.split(":")[0] ?? "";
  return hostname;
}

function isBlockedProductionHostname(hostname: string): boolean {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "vercel.app" ||
    hostname.endsWith(".vercel.app")
  );
}

function allowedTurnstileHostnames(request: Request): Set<string> {
  const hostnames = new Set(
    (process.env.TURNSTILE_HOSTNAMES ?? "")
      .split(",")
      .map((hostname) => normalizeHostname(hostname))
      .filter(Boolean),
  );

  if (process.env.VERCEL_ENV === "preview") {
    for (const candidate of [
      process.env.VERCEL_URL,
      process.env.VERCEL_BRANCH_URL,
    ]) {
      const hostname = normalizeHostname(candidate);
      if (hostname) hostnames.add(hostname);
    }

    const requestHost = normalizeHostname(request.headers.get("host"));
    if (requestHost.endsWith(".vercel.app")) {
      hostnames.add(requestHost);
    }
  }

  if (process.env.VERCEL_ENV === "production") {
    for (const hostname of [...hostnames]) {
      if (isBlockedProductionHostname(hostname)) {
        hostnames.delete(hostname);
      }
    }
  }

  return hostnames;
}

function clientIp(request: Request): string | undefined {
  const forwarded = request.headers.get("x-forwarded-for");
  if (!forwarded) return undefined;
  const first = forwarded.split(",")[0]?.trim();
  return first || undefined;
}

export async function verifyTurnstileToken(
  request: Request,
  token: unknown,
  expectedAction: string,
): Promise<Response | null> {
  if (
    typeof token !== "string" ||
    token.length === 0 ||
    token.length > TURNSTILE_TOKEN_MAX_LENGTH
  ) {
    return jsonError(VERIFICATION_ERROR, 400);
  }

  const secret = process.env.TURNSTILE_SECRET?.trim();
  if (!secret) {
    return jsonError(GENERIC_ERROR, 500);
  }

  const expectedHostnames = allowedTurnstileHostnames(request);
  if (expectedHostnames.size === 0) {
    return jsonError(VERIFICATION_ERROR, 403);
  }

  let result: {
    success?: unknown;
    action?: unknown;
    hostname?: unknown;
  };

  try {
    const body = new URLSearchParams({
      secret,
      response: token,
    });
    const remoteip = clientIp(request);
    if (remoteip) {
      body.set("remoteip", remoteip);
    }

    const response = await fetch(TURNSTILE_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      signal: AbortSignal.timeout(10_000),
      body,
    });

    if (!response.ok) {
      return jsonError(VERIFICATION_ERROR, 403);
    }

    result = (await response.json()) as typeof result;
  } catch {
    return jsonError(VERIFICATION_ERROR, 403);
  }

  if (
    result.success !== true ||
    result.action !== expectedAction ||
    typeof result.hostname !== "string" ||
    !expectedHostnames.has(normalizeHostname(result.hostname))
  ) {
    return jsonError(VERIFICATION_ERROR, 403);
  }

  return null;
}
