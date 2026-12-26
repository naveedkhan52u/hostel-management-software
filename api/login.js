const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwYAMRjsOUCOG6vhV1Hesml9iHl69W6oSobz0OOzMVpv0q2KyWXi2DVamA1ZTEIeCMUyA/exec";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ success: false, message: "Method not allowed." });
  }

  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required." });
    }

    const upstream = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "login", data: { email: email.trim(), password } })
    });

    const result = await upstream.json();
    if (!upstream.ok || !result.success || !result.data || !result.data.success || !result.data.token) {
      return res.status(401).json({
        success: false,
        message: result.data?.message || "Invalid email or password."
      });
    }

    return res.status(200).json(result.data);
  } catch (error) {
    return res.status(502).json({ success: false, message: "Unable to reach the authentication service." });
  }
}