const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwYAMRjsOUCOG6vhV1Hesml9iHl69W6oSobz0OOzMVpv0q2KyWXi2DVamA1ZTEIeCMUyA/exec";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ success: false, message: "Method not allowed." });
  }

  try {
    const authorization = req.headers.authorization || "";
    const token = authorization.startsWith("Bearer ")
      ? authorization.slice(7).trim()
      : "";

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please log in."
      });
    }

    const upstream = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "getDashboard",
        data: {},
        token
      })
    });

    const result = await upstream.json();

    if (!upstream.ok || !result.success) {
      return res.status(401).json({
        success: false,
        message: "Your session is invalid or expired. Please log in again."
      });
    }

    return res.status(200).json(result);
  } catch (error) {
    return res.status(502).json({
      success: false,
      message: "Unable to reach the Google Sheets dashboard API."
    });
  }
}
