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

    const rawResponse = await upstream.text();
    let result;
    try {
      result = JSON.parse(rawResponse);
    } catch (_) {
      return res.status(502).json({
        success: false,
        message: "Google Apps Script returned an unreadable response. Check its latest deployment."
      });
    }

    // Apps Script wraps route results inside result.data.
    const loginResult = result && result.data && typeof result.data === "object"
      ? result.data
      : result;

    if (!upstream.ok || !result || result.success === false) {
      return res.status(502).json({
        success: false,
        message: result?.message || "Google Apps Script rejected the login request."
      });
    }

    if (!loginResult || loginResult.success !== true || !loginResult.token) {
      return res.status(401).json({
        success: false,
        message: loginResult?.message || result?.message || "Login was rejected. Verify the admin account and password hash in the Admin_user authentication sheet."
      });
    }

    return res.status(200).json(loginResult);
  } catch (error) {
    console.error("Admin login API error:", error.message);
    return res.status(502).json({
      success: false,
      message: "Unable to reach the authentication service. Check the Apps Script deployment."
    });
  }
}