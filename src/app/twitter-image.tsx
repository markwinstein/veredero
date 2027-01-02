import { createShareImageResponse } from "@/lib/share-image";

export { alt, contentType, size } from "@/lib/share-image";

export const runtime = "nodejs";

export default async function Image() {
  return createShareImageResponse();
}
