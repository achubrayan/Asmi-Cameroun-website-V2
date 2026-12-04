import { createApp } from "../../api/app";

declare const __ASMI_HTML_TEMPLATE__: string;

const app = createApp({ htmlTemplate: __ASMI_HTML_TEMPLATE__ });

export default async function handler(request: Request): Promise<Response> {
  return app.fetch(request);
}

// Existing CDN files win; dynamic pages, APIs and real 404s reach Hono.
export const config = {
  path: "/*",
  preferStatic: true,
};
