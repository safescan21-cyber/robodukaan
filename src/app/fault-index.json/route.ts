import { faultSearchItems } from "@/lib/fault-codes";

// All error codes for the search box, loaded only when a visitor starts searching (keeps pages light).
// No request data is read, so the build saves this as a static file.

export function GET() {
  return Response.json(faultSearchItems(), { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
}
