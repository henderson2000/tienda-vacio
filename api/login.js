import {credencialesValidas, crearToken, permitir, json} from "./_lib.js";

// POST /api/login {usuario, clave} → token de sesión por 12 horas
// Máximo 5 intentos por minuto desde la misma conexión, para frenar a quien quiera adivinar la contraseña.
export async function POST(request){
  const ip = (request.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
  try{
    if(!(await permitir(ip, 5, "login"))) return json({error:"Demasiados intentos. Esperá un minuto y probá de nuevo."}, 429);
  }catch(e){ /* si la base no responde, no bloqueamos el ingreso */ }
  let b = {};
  try{ b = await request.json(); }catch(e){}
  if(typeof b.usuario !== "string" || typeof b.clave !== "string" || b.usuario.length > 100 || b.clave.length > 200 || !credencialesValidas(b.usuario, b.clave)){
    await new Promise(r => setTimeout(r, 600));
    return json({error:"Usuario o contraseña incorrectos."}, 401);
  }
  return json({token: crearToken()});
}
