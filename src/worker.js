/**
 * Legacy route redirects preserved when rebranding SubTrack to PayQue.
 */
const LEGACY_REDIRECTS = new Map([
  ["/apps/subtrack", "/apps/payque/"],
  ["/apps/subtrack/", "/apps/payque/"],
  ["/apps/subtrack/privacy-policy", "/apps/payque/privacy-policy/"],
  ["/apps/subtrack/privacy-policy/", "/apps/payque/privacy-policy/"],
  ["/apps/subtrack/privacy", "/apps/payque/privacy-policy/"],
  ["/apps/subtrack/privacy/", "/apps/payque/privacy-policy/"],
  ["/assets/subtrack-icon.png", "/assets/payque-icon.png"],
]);

/**
 * Cloudflare Worker entrypoint for guharo.us static site.
 * Handles canonical www -> apex redirects, legacy slug redirects, and logs asset fallback/error events.
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const redirectPath = LEGACY_REDIRECTS.get(url.pathname);

    if (url.hostname === "www.guharo.us" || redirectPath) {
      const target = new URL(request.url);
      target.hostname = "guharo.us";
      target.protocol = "https:";
      if (redirectPath) {
        target.pathname = redirectPath;
      }

      console.log(
        JSON.stringify({
          message: "canonical redirect",
          fromHost: url.hostname,
          fromPath: url.pathname,
          toHost: target.hostname,
          toPath: target.pathname,
        }),
      );

      return Response.redirect(target.toString(), 301);
    }

    try {
      const response = await env.ASSETS.fetch(request);

      if (response.status >= 400) {
        console.log(
          JSON.stringify({
            message: "asset status",
            method: request.method,
            path: url.pathname,
            status: response.status,
          }),
        );
      }

      return response;
    } catch (error) {
      console.error(
        JSON.stringify({
          message: "asset fetch failed",
          method: request.method,
          path: url.pathname,
          error: error instanceof Error ? error.message : String(error),
        }),
      );

      return new Response("Internal Server Error", {
        status: 500,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
        },
      });
    }
  },
};
