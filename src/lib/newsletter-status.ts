export function firstSearchParam(
  value: string | string[] | undefined,
): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function wantsJsonResponse(request: Request): boolean {
  const accept = (request.headers.get("accept") ?? "").toLowerCase();
  const contentType = (request.headers.get("content-type") ?? "").toLowerCase();
  return (
    accept.includes("application/json") || contentType.includes("application/json")
  );
}
