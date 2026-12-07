import {createService} from '../server/standalone.js';
import {makeBlobStore} from '../server/vercel-store.js';
export default async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  const send=(status,data)=>res.status(status).json(data);
  if(req.method!=='POST'){res.setHeader('Allow','POST');return send(405,{message:'POST required'});}
  // Never enable the pilot on the public production site.
  if(process.env.VERCEL_ENV!=='preview'||process.env.LM_PILOT_ENABLED!=='1')return send(503,{message:'Independent preview is disabled'});
  if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))return send(415,{message:'JSON required'});
  try {
    if(Number(req.headers['content-length']||0)>8192)return send(413,{message:'Payload too large'});
    let body;
    try{body=typeof req.body==='string'?JSON.parse(req.body):req.body;}catch{return send(400,{message:'Invalid JSON'});}
    if(!body||JSON.stringify(body).length>8192)return send(400,{message:'Invalid payload'});
    const auth=req.headers.authorization;
    const token=typeof auth==='string'&&auth.startsWith('Bearer ')?auth.slice(7):null;
    const service=createService(makeBlobStore('preview'),{invite:process.env.LM_PILOT_INVITE,accountKey:process.env.LM_ACCOUNT_KEY});
    const result=await service(body,token);
    return send(result.status,result.data);
  }catch{return send(503,{message:'Independent storage or service unavailable'});}
}
