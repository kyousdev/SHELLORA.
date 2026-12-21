// Vercel serverless endpoint: real AI agriculture/application assistant
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", process.env.APP_ORIGIN || "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: "AI belum dikonfigurasi. Set OPENAI_API_KEY di Vercel." });
  const { message, history = [] } = req.body || {};
  if (!message || typeof message !== "string" || message.length > 4000) return res.status(400).json({ error: "Pesan tidak valid." });
  const messages = [
    { role: "system", content: "Kamu Shellora Bot, asisten ramah berbahasa Indonesia. Bantu pertanian, pemupukan, dan penggunaan aplikasi SHELLORA. Produk SHELLORA: pupuk cair 100 ml, harga Rp15.000, dosis pada informasi produk 5 ml per 1 liter air, komposisi ekstrak cangkang kerang hijau, air, cuka. Waktu pemupukan umum lebih baik pagi atau sore dan hindari terik; jelaskan bahwa jadwal tergantung tanaman, label, kondisi tanah dan iklim. Jangan memberi klaim bahwa pupuk pasti menyembuhkan penyakit; sarankan diagnosis dan konsultasi penyuluh bila gejala berat. Cangkang kerang ditukar Rp6.000/kg. Jangan mengarang data produk atau transaksi. Jawab ringkas, praktis, dan ajukan pertanyaan lanjutan seperlunya." },
    ...history.slice(-8).filter(x => ["user","assistant"].includes(x.role)).map(x => ({role:x.role,content:String(x.content).slice(0,2000)})),
    { role: "user", content: message }
  ];
  try {
    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST", headers: { "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: process.env.AI_MODEL || "gpt-4o-mini", messages, temperature: 0.4, max_tokens: 700 })
    });
    const data = await r.json();
    if (!r.ok) return res.status(502).json({ error: data.error?.message || "Layanan AI gagal." });
    return res.status(200).json({ answer: data.choices?.[0]?.message?.content || "Maaf, belum ada jawaban." });
  } catch { return res.status(500).json({ error: "Tidak dapat menghubungi layanan AI." }); }
}