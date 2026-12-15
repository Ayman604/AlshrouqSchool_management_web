 const BACKEND = "https://alshrouq-api.runasp.net/";
 export async function onRequest(context) {
  const url = new URL(context.request.url);
  const target = new URL(url.pathname + url.search, BACKEND);

  const headers = new Headers(context.request.headers);
  headers.delete("host");
  headers.set(
  "X-Forwarded-For",
   context.request.headers.get("CF-Connecting-IP") || ""
  );
  return fetch(target.toString(), {
    method: context.request.method,
    headers,
    body: context.request.body,
  });
}