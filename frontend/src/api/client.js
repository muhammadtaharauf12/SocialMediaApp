
const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api";

export const FILE_BASE =
  import.meta.env.VITE_FILE_URL ?? BASE.replace(/\/api\/?$/, "");

export const PATH = {
  login: "/auth/login",
  signup: "/auth/signup",
  me: "/users/profile",
  posts: "/posts",
  comments: "/comments",
};

export async function api(path, { method = "GET", body } = {}) {
  const token = localStorage.getItem("token");

  const isFormData = body instanceof FormData;

  const res = await fetch(BASE + path, {
    method,
    headers: {
      ...(body && !isFormData && {
        "Content-Type": "application/json",
      }),
      ...(token && {
        Authorization: `Bearer ${token}`,
      }),
    },
    body: body
      ? isFormData
        ? body
        : JSON.stringify(body)
      : undefined,
  });

  let json = null;

  try {
    json = await res.json();
  } catch {
    // Empty response
  }

  if (!res.ok) {
    const isAuthCall =
      path.startsWith(PATH.login) ||
      path.startsWith(PATH.signup);

    if (res.status === 401 && !isAuthCall) {
      localStorage.removeItem("token");
      window.location.assign("/login");
    }

    throw new Error(
      json?.message || `Request failed (${res.status})`
    );
  }

  return json;
}
