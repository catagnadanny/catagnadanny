import {publicConfig} from '../src/server-config.js';
export default function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 try{return res.status(200).json(publicConfig());}catch{return res.status(503).json({error:'Configuración inválida: usa únicamente URL y clave pública de Supabase.'});}
}
