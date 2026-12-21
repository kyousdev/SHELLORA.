// Verifikasi Google ID token di server, bukan mempercayai nama/email dari browser.
import { OAuth2Client } from "google-auth-library";
const client = new OAuth2Client();
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({error:"Method not allowed"});
  const { credential } = req.body || {};
  if (!credential || !process.env.GOOGLE_CLIENT_ID) return res.status(400).json({error:"Google credential atau GOOGLE_CLIENT_ID belum tersedia."});
  try {
    const ticket = await client.verifyIdToken({ idToken: credential, audience: process.env.GOOGLE_CLIENT_ID });
    const p = ticket.getPayload();
    return res.status(200).json({ user: { name:p.name, email:p.email, picture:p.picture, googleId:p.sub, emailVerified:p.email_verified } });
  } catch { return res.status(401).json({error:"Token Google tidak valid atau kedaluwarsa."}); }
}