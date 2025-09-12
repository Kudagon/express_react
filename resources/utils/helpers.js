// resources/utils/helpers.js
export async function fetchMe() {
  try {
    const response = await fetch("/api/auth/me", {
      method: "GET",
      credentials: "include", // important to send cookie
    });

    if (!response.ok) {
      return null; // not authenticated
    }

    const data = await response.json();
    return data.data.user || null;
  } catch (err) {
    return null;
  }
}
