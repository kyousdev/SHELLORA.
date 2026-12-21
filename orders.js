// Validate price and forward order/exchange request to Apps Script Sheet endpoint.
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", process.env.APP_ORIGIN || "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({error:"Method not allowed"});
  if (!process.env.SHEETS_WEBAPP_URL) return res.status(503).json({error:"Google Sheets belum dikonfigurasi."});
  const d=req.body||{};
  if (d.type==="order") {
    const qty=Math.max(1,Math.min(50,Math.floor(Number(d.qty)||0)));
    if (!d.address || !d.payment) return res.status(400).json({error:"Alamat dan metode pembayaran wajib diisi."});
    d.qty=qty; d.total=qty*15000; d.product="Pupuk Cair SHELLORA 100 ml";
  } else if (d.type==="exchange") {
    const weight=Number(d.weight);
    if (!d.seller || !d.address || !Number.isFinite(weight) || weight<=0 || weight>10000) return res.status(400).json({error:"Data penukaran tidak valid."});
    d.weight=weight; d.value=Math.round(weight*6000);
  } else return res.status(400).json({error:"Jenis transaksi tidak dikenal."});
  try {
    const r=await fetch(process.env.SHEETS_WEBAPP_URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(d)});
    if(!r.ok) throw new Error("Sheets endpoint returned "+r.status);
    return res.status(200).json({ok:true,transaction:d.type,total:d.total||d.value});
  } catch { return res.status(502).json({error:"Gagal menyimpan ke Google Sheets."}); }
}