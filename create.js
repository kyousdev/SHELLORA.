// Midtrans Snap payment session. Set server key in Vercel Environment Variables.
export default async function handler(req,res) {
  res.setHeader("Access-Control-Allow-Origin",process.env.APP_ORIGIN||"*");
  res.setHeader("Access-Control-Allow-Headers","Content-Type");
  res.setHeader("Access-Control-Allow-Methods","POST, OPTIONS");
  if(req.method==="OPTIONS") return res.status(204).end();
  if(req.method!=="POST") return res.status(405).json({error:"Method not allowed"});
  if(!process.env.MIDTRANS_SERVER_KEY) return res.status(503).json({error:"Midtrans belum dikonfigurasi. Pesanan bisa memakai transfer/COD secara manual."});
  const {qty=1,customer={}}=req.body||{},count=Math.max(1,Math.min(50,Math.floor(Number(qty)||1)));
  const orderId="SHL-"+Date.now();
  const payload={transaction_details:{order_id:orderId,gross_amount:count*15000},item_details:[{id:"SHELLORA-100",price:15000,quantity:count,name:"Pupuk Cair SHELLORA 100 ml"}],customer_details:{first_name:String(customer.name||"Pembeli").slice(0,50),email:String(customer.email||"").slice(0,100),phone:String(customer.phone||"").slice(0,20)}};
  try{
    const r=await fetch("https://app.sandbox.midtrans.com/snap/v1/transactions",{method:"POST",headers:{"Authorization":"Basic "+Buffer.from(process.env.MIDTRANS_SERVER_KEY+":").toString("base64"),"Content-Type":"application/json"},body:JSON.stringify(payload)});
    const d=await r.json();if(!r.ok)return res.status(502).json({error:d.error_messages?.join(" ")||"Gagal membuat pembayaran."});
    return res.status(200).json({token:d.token,redirect_url:d.redirect_url,order_id:orderId});
  }catch{return res.status(500).json({error:"Payment server error."});}
}