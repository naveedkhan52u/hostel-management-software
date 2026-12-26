const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwYAMRjsOUCOG6vhV1Hesml9iHl69W6oSobz0OOzMVpv0q2KyWXi2DVamA1ZTEIeCMUyA/exec";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ success: false, message: "Method not allowed." });
  }

  try {
    const upstream = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "getDashboard", data: {} })
    });

    const result = await upstream.json();
    if (!upstream.ok || !result.success) {
      return res.status(502).json({
        success: false,
        message: result.message || "Google Apps Script request failed."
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
