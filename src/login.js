import { watchUser, loginWithGoogle } from "./cloud.js";

const page = document.createElement("div");
page.style.cssText = "position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;padding:24px;background:#101315;color:#fff;font-family:sans-serif;text-align:center";
page.innerHTML = '<h1 style="margin:0;letter-spacing:6px">ASCEND</h1><p style="margin:0;opacity:.7">Sign in to start your journey</p><button type="button" style="padding:14px 24px;border:0;border-radius:8px;background:#fff;color:#111;font-size:16px;font-weight:600">Login with Google</button><p style="margin:0;color:#ff8080;font-size:13px"></p>';
const button = page.querySelector("button");
const error = page.querySelector("p:last-child");

button.addEventListener("click", async () => {
  button.disabled = true;
  error.textContent = "";
  try {
    await loginWithGoogle();
  } catch (e) {
    error.textContent = "Login failed: " + (e.message || e);
  }
  button.disabled = false;
});

document.body.appendChild(page);
watchUser((user) => { page.style.display = user ? "none" : "flex"; });
