export default async function handler(req,res){
  if(req.method!=='POST')return res.status(405).json({ok:false,error:'Method not allowed'});
  const {message}=req.body||{};
  if(typeof message!=='string'||!message.trim()||message.length>2000)return res.status(400).json({ok:false,error:'Pertanyaan tidak valid.'});
  if(!process.env.OPENAI_API_KEY)return res.status(503).json({ok:false,error:'Chatbot belum dikonfigurasi. Tambahkan OPENAI_API_KEY di Vercel.'});
  try{
    const messages=[{role:'system',content:'Kamu Asisten Pertanian SHELLORA. Jawab dalam bahasa Indonesia dengan jelas dan aman. Bantu pertanyaan budidaya, pemupukan, penyiraman, hama dan penyakit. Dosis yang tertera untuk SHELLORA adalah 5 ml per 1 liter air; jangan mengarang frekuensi atau dosis lain. Sarankan memperhatikan label produk, kondisi tanaman, dan berkonsultasi dengan penyuluh jika gejala berat. Hindari klaim pasti menyembuhkan.'},{role:'user',content:message}];
    const r=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4o-mini',messages,max_tokens:600,temperature:.4})});
    const d=await r.json();if(!r.ok)throw Error('AI provider error');return res.status(200).json({ok:true,reply:d.choices?.[0]?.message?.content||'Maaf, belum ada jawaban.'});
  }catch(e){return res.status(500).json({ok:false,error:'Chatbot sedang bermasalah. Coba lagi nanti.'});}
}
