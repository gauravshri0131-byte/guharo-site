/**
 * Cloudflare Worker entrypoint for guharo.us static site.
 * Handles canonical www -> apex redirects and logs asset fallback/error events.
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.hostname === "www.guharo.us") {
      const target = new URL(request.url);
      target.hostname = "guharo.us";
      target.protocol = "https:";

      console.log(
        JSON.stringify({
          message: "canonical redirect",
          from: url.hostname,
          to: target.hostname,
          path: url.pathname,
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
