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

    if (!upstream.ok || !result || result.success === false) {
      return res.status(401).json({
        success: false,
        message: result?.message || "Your session is invalid or expired. Please log in again."
      });
    }

    // Apps Script may wrap the route result in a data property.
    let dashboardData = result;
    for (let depth = 0; depth < 4 && dashboardData && !dashboardData.statistics; depth++) {
      if (dashboardData.data && typeof dashboardData.data === "object") dashboardData = dashboardData.data;
      else break;
    }

    if (!dashboardData || !dashboardData.statistics) {
      return res.status(502).json({
        success: false,
        message: dashboardData?.message || "Google Apps Script did not return dashboard statistics."
      });
    }

    return res.status(200).json({
      success: true,
      data: dashboardData
    });
  } catch (error) {
    return res.status(502).json({
      success: false,
      message: "Unable to reach the Google Sheets dashboard API."
    });
  }
}
