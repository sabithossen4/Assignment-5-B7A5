const base =
  process.env.API_BASE_URL ||
  "https://fixitnow-backend-35hi.onrender.com/api/v1";
export const session = "fixit_session";
export function upstream(
  path: string,
  token?: string,
  method = "GET",
  body?: string,
) {
  return fetch(base + "/" + path, {
    method,
    body,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(55000),
  });
}
