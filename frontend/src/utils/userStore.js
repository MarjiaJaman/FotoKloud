/** Save user data to localStorage and notify all Navbar instances */
export const saveUser = (patch) => {
  const current = (() => { try { return JSON.parse(localStorage.getItem("user") || "{}"); } catch { return {}; } })();
  const next = { ...current, ...patch };
  localStorage.setItem("user", JSON.stringify(next));
  window.dispatchEvent(new Event("user-updated"));
  return next;
};
