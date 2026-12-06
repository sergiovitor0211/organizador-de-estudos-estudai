const BASE_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

async function api(path, options = {}) {
  const { method = "GET", body } = options;
  const isFormData = body instanceof FormData;
  const headers = {};

  if (body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json";
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    });
  } catch {
    throw new Error(
      "Não foi possível conectar ao backend. Confira se a API está em execução e se o endereço está correto."
    );
  }

  if (!response.ok) {
    let detail = "";
    try {
      const data = await response.json();
      detail = typeof data.detail === "string"
        ? data.detail
        : Array.isArray(data.detail)
          ? data.detail.map((item) => item.msg).join("; ")
          : "";
    } catch {
      // Algumas respostas, como HTTP 204, não possuem corpo JSON.
    }

    throw new Error(detail || `A API respondeu com erro HTTP ${response.status}.`);
  }

  if (response.status === 204) return null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) return response.json();
  return null;
}

api.baseUrl = BASE_URL;

export { api };
