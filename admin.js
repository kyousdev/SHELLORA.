// Basic admin data endpoint; protect with a strong secret. Production: use proper admin auth.
export default async function handler(req,res){
 if(req.method!=="GET")return res.status(405).json({error:"Method not allowed"});
 const key=req.headers.authorization?.replace(/^Bearer\s+/i,"");
 if(!process.env.ADMIN_SECRET||key!==process.env.ADMIN_SECRET)return res.status(401).json({error:"Unauthorized"});
 if(!process.env.SHEETS_WEBAPP_URL)return res.status(503).json({error:"Sheets endpoint missing"});
 // Apps Script should be extended with doGet?action=admin and a server-side secret to return rows.
 return res.status(501).json({error:"Endpoint siap diproteksi. Tambahkan handler admin read di Apps Script untuk menampilkan transaksi; jangan membuka spreadsheet publik."});
}