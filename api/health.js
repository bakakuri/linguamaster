export default function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({message:'GET required'});}
 return res.status(200).json({status:'ok',service:'linguamaster-vercel',version:'20.0.1',pilotEnabled:process.env.VERCEL_ENV==='preview'&&process.env.LM_PILOT_ENABLED==='1'});
}
