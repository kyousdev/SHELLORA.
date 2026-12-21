export default async function handler(req, res) {
  res.setHeader(
    "Access-Control-Allow-Origin",
    process.env.APP_ORIGIN || "*"
  );

  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization"
  );

  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, OPTIONS"
  );

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  const secret = req.headers.authorization
    ?.replace(/^Bearer\s+/i, "");

  if (
    !process.env.ADMIN_SECRET ||
    secret !== process.env.ADMIN_SECRET
  ) {
    return res.status(401).json({
      error: "Login admin tidak valid"
    });
  }

  const sheetsUrl = process.env.SHEETS_WEBAPP_URL;
  const sheetsSecret = process.env.SHEETS_ADMIN_SECRET;

  if (!sheetsUrl || !sheetsSecret) {
    return res.status(503).json({
      error: "Konfigurasi Google Sheets belum lengkap"
    });
  }

  try {
    if (req.method === "GET") {
      const url =
        sheetsUrl +
        "?action=admin&secret=" +
        encodeURIComponent(sheetsSecret);

      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok || !data.ok) {
        return res.status(502).json({
          error: data.error || "Gagal mengambil data Sheets"
        });
      }

      return res.status(200).json(data);
    }

    if (req.method === "POST") {
      const body = req.body || {};

      if (
        !["Orders", "Exchanges"].includes(body.sheet) ||
        !Number(body.row) ||
        !body.status
      ) {
        return res.status(400).json({
          error: "Data update tidak valid"
        });
      }

      const response = await fetch(sheetsUrl, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify({
          action: "updateStatus",
          secret: sheetsSecret,
          sheet: body.sheet,
          row: Number(body.row),
          status: body.status
        })
      });

      const data = await response.json();

      if (!response.ok || !data.ok) {
        return res.status(502).json({
          error: data.error || "Gagal memperbarui status"
        });
      }

      return res.status(200).json({
        ok: true
      });
    }

    return res.status(405).json({
      error: "Method not allowed"
    });

  } catch (error) {
    return res.status(500).json({
      error: "Google Sheets tidak dapat dihubungi"
    });
  }
}
