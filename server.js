'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const vm = require('node:vm');

const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const UPLOAD_DIR = path.join(ROOT, 'uploads');
const WORKS_FILE = path.join(DATA_DIR, 'works.json');
const ADMIN_FILE = path.join(DATA_DIR, 'admin.json');
const PORT = Number(process.env.PORT || 3000);
fs.mkdirSync(DATA_DIR, {recursive:true}); fs.mkdirSync(UPLOAD_DIR, {recursive:true});
const sandbox = {window:{}};
vm.runInNewContext(fs.readFileSync(path.join(ROOT,'config.js'),'utf8'), sandbox);
const initialWorks = sandbox.window.EXHIBITION.works;
const readJson = (file, fallback) => { try { return JSON.parse(fs.readFileSync(file,'utf8')); } catch { return fallback; } };
const writeJson = (file, data) => fs.writeFileSync(file, JSON.stringify(data,null,2), {mode:0o600});
const scrypt = (password, salt) => crypto.scryptSync(password, salt, 64).toString('hex');
let admin = readJson(ADMIN_FILE, null);
if (!admin || !admin.email || !admin.hash || !admin.salt) {
  const salt=crypto.randomBytes(16).toString('hex'); admin={email:'admin@art.com',salt,hash:scrypt('654321',salt)}; writeJson(ADMIN_FILE,admin);
}
let addedWorks = readJson(WORKS_FILE, []);
const SITE_FILE = path.join(DATA_DIR, 'site.json');
const defaultSettings = {
  email: sandbox.window.EXHIBITION.email || '',
  instagram: sandbox.window.EXHIBITION.instagram || '',
  instagramHandle: sandbox.window.EXHIBITION.instagramHandle || '',
  otherSocial: sandbox.window.EXHIBITION.otherSocial || '',
  otherSocialHandle: sandbox.window.EXHIBITION.otherSocialHandle || '',
  shop: sandbox.window.EXHIBITION.shop || ''
};
const savedSettings = readJson(SITE_FILE, null);
const settings = {...defaultSettings, ...(savedSettings && typeof savedSettings === 'object' ? savedSettings : {})};
const sessions = new Map(), attempts = new Map();
const mimeTypes={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon'};
function send(res,status,data,headers={}){const body=Buffer.isBuffer(data)?data:Buffer.from(typeof data==='string'?data:JSON.stringify(data));res.writeHead(status,{'Content-Type':Buffer.isBuffer(data)?'application/octet-stream':'application/json; charset=utf-8','Content-Length':body.length,'X-Content-Type-Options':'nosniff','Cache-Control':'no-store','Referrer-Policy':'no-referrer',...headers});res.end(body)}
function json(res,status,obj,headers={}){send(res,status,obj,headers)}
function cookies(req){return Object.fromEntries((req.headers.cookie||'').split(';').map(x=>x.trim().split('=').map(decodeURIComponent)).filter(x=>x.length===2))}
function session(req){const token=cookies(req).art_session;const s=sessions.get(token);if(!s)return null;if(s.expires<Date.now()){sessions.delete(token);return null}return s}
function requireAuth(req,res){if(!session(req)){json(res,401,{error:'Требуется авторизация'});return false}return true}
function readBody(req,limit=18*1024*1024){return new Promise((resolve,reject)=>{let size=0,chunks=[];req.on('data',c=>{size+=c.length;if(size>limit){reject(Object.assign(new Error('Слишком большой запрос'),{status:413}));req.destroy()}else chunks.push(c)});req.on('end',()=>{try{resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')||'{}'))}catch{reject(Object.assign(new Error('Некорректный JSON'),{status:400}))}});req.on('error',reject)})}
function safeText(value,max=3000){return String(value??'').trim().slice(0,max)}
function safeUrl(value, max=2000){
  const s = String(value ?? '').trim();
  if (!s || s.length > max) return null;
  try { const u = new URL(s); if (u.protocol !== 'http:' && u.protocol !== 'https:') return null; return u.href; } catch { return null; }
}
function safeEmail(value, max=200){
  const s = String(value ?? '').trim();
  if (!s || s.length > max) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return null;
  return s;
}
function deriveHandle(url){
  if (!url) return '';
  try { const u = new URL(url); const seg = u.pathname.split('/').filter(Boolean).pop(); return seg ? '@' + seg : ''; } catch { return ''; }
}
function publicWork(w){return w}
function contentTypeOk(mime){return ['image/jpeg','image/png','image/webp'].includes(mime)}
async function handler(req,res){
  const url=new URL(req.url,'http://localhost'); const pathname=decodeURIComponent(url.pathname);
  if(req.method==='GET'&&pathname==='/api/works')return json(res,200,[...initialWorks,...addedWorks].map(publicWork));
  if(req.method==='POST'&&pathname==='/api/login'){
    const ip=req.socket.remoteAddress||'unknown', now=Date.now(), entry=attempts.get(ip)||{count:0,until:now+900000};if(entry.until<now){entry.count=0;entry.until=now+900000}if(entry.count>=10)return json(res,429,{error:'Слишком много попыток. Попробуйте через 15 минут.'});
    const body=await readBody(req,20000);const email=safeText(body.email,200).toLowerCase(),password=String(body.password||'');const hash=scrypt(password,admin.salt);const ok=email===admin.email.toLowerCase()&&crypto.timingSafeEqual(Buffer.from(hash,'hex'),Buffer.from(admin.hash,'hex'));
    if(!ok){entry.count++;attempts.set(ip,entry);return json(res,401,{error:'Неверный email или пароль'})}attempts.delete(ip);const token=crypto.randomBytes(32).toString('hex');sessions.set(token,{expires:Date.now()+8*60*60*1000});return json(res,200,{ok:true,email:admin.email},{'Set-Cookie':`art_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800${req.headers['x-forwarded-proto']==='https'?'; Secure':''}`});
  }
  if(req.method==='GET'&&pathname==='/api/session')return json(res,200,{authenticated:!!session(req),email:session(req)?admin.email:null});
  if(req.method==='GET'&&pathname==='/api/settings')return json(res,200,settings);
  if(req.method==='POST'&&pathname==='/api/logout'){const token=cookies(req).art_session;sessions.delete(token);return json(res,200,{ok:true},{'Set-Cookie':'art_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'});}
  if(pathname.startsWith('/api/')){
    if(!requireAuth(req,res))return;
    if(req.method==='POST'&&pathname==='/api/password'){
      const body=await readBody(req,20000),current=String(body.currentPassword||''),next=String(body.newPassword||'');const currentHash=scrypt(current,admin.salt);
      if(!crypto.timingSafeEqual(Buffer.from(currentHash,'hex'),Buffer.from(admin.hash,'hex')))return json(res,400,{error:'Текущий пароль указан неверно'});
      if(next.length<8||next.length>200)return json(res,400,{error:'Новый пароль должен содержать от 8 до 200 символов'});
      const salt=crypto.randomBytes(16).toString('hex'),updated={...admin,salt,hash:scrypt(next,salt)};
      // Persist first, then switch the in-memory credentials, so memory and disk never disagree.
      try{writeJson(ADMIN_FILE,updated)}catch(err){console.error('Cannot save admin.json:',err.message);return json(res,500,{error:'Не удалось сохранить новый пароль на сервере'})}
      admin=updated;
      // Sign out every other session; the current one stays active.
      const currentToken=cookies(req).art_session;for(const token of sessions.keys())if(token!==currentToken)sessions.delete(token);
      return json(res,200,{ok:true,message:'Пароль изменён. Используйте новый пароль при следующем входе.'});
    }
    if(req.method==='POST'&&pathname==='/api/settings'){
      const b=await readBody(req,20000);
      const email=safeEmail(b.email), instagram=safeUrl(b.instagram), otherSocial=safeUrl(b.otherSocial), shop=safeUrl(b.shop);
      if(!email)return json(res,400,{error:'Укажите корректный email'});
      if(b.instagram!=null&&String(b.instagram).trim()!==''&&!instagram)return json(res,400,{error:'Ссылка на Instagram (RU) должна начинаться с http:// или https://'});
      if(b.otherSocial!=null&&String(b.otherSocial).trim()!==''&&!otherSocial)return json(res,400,{error:'Ссылка на Instagram (EN) должна начинаться с http:// или https://'});
      if(b.shop!=null&&String(b.shop).trim()!==''&&!shop)return json(res,400,{error:'Ссылка на сайт продаж должна начинаться с http:// или https://'});
      const next={email, instagram:instagram||'', instagramHandle:deriveHandle(instagram), otherSocial:otherSocial||'', otherSocialHandle:deriveHandle(otherSocial), shop:shop||''};
      Object.assign(settings,next); writeJson(SITE_FILE,settings);
      return json(res,200,{ok:true,settings});
    }
    if(req.method==='POST'&&pathname==='/api/works'){
      const b=await readBody(req);const title=safeText(b.title,160),titleEn=safeText(b.titleEn,160),description=safeText(b.description,3000),descriptionEn=safeText(b.descriptionEn,3000);
      if(!title||!titleEn||!description||!descriptionEn)return json(res,400,{error:'Заполните название и описание на обоих языках'});
      const mime=safeText(b.mime,40);if(!contentTypeOk(mime))return json(res,400,{error:'Поддерживаются JPG, PNG и WebP'});
      const raw=String(b.image||'');const match=raw.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);if(!match||match[1]!==mime)return json(res,400,{error:'Не удалось прочитать изображение'});
      const bytes=Buffer.from(match[2],'base64');if(!bytes.length||bytes.length>12*1024*1024)return json(res,400,{error:'Изображение должно быть меньше 12 МБ'});
      const signatures={'image/jpeg':bytes=>bytes[0]===0xff&&bytes[1]===0xd8,'image/png':bytes=>bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),'image/webp':bytes=>bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP'};if(!signatures[mime](bytes))return json(res,400,{error:'Файл не соответствует формату изображения'});
      const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[mime],id=crypto.randomUUID(),filename=`${id}.${ext}`;fs.writeFileSync(path.join(UPLOAD_DIR,filename),bytes,{flag:'wx'});
      const work={id,number:String(initialWorks.length+addedWorks.length+1).padStart(2,'0'),title,english:titleEn,image:`uploads/${filename}`,original:`uploads/${filename}`,width:Math.max(0,Math.min(20000,Number(b.width)||0)),height:Math.max(0,Math.min(20000,Number(b.height)||0)),description,type:'',en:{title:titleEn,description:descriptionEn}};addedWorks.push(work);writeJson(WORKS_FILE,addedWorks);return json(res,201,{ok:true,work});
    }
    const del=pathname.match(/^\/api\/works\/([a-f0-9-]+)$/i);if(req.method==='DELETE'&&del){const index=addedWorks.findIndex(w=>w.id===del[1]);if(index<0)return json(res,404,{error:'Работа не найдена'});const [removed]=addedWorks.splice(index,1);const file=path.join(ROOT,removed.image||'');if(file.startsWith(UPLOAD_DIR+path.sep))try{fs.unlinkSync(file)}catch{};writeJson(WORKS_FILE,addedWorks);return json(res,200,{ok:true});}
    return json(res,404,{error:'API route not found'});
  }
  if(req.method!=='GET'&&req.method!=='HEAD')return json(res,405,{error:'Method not allowed'});
  if(pathname.startsWith('/data/')||pathname==='/server.js'||pathname.startsWith('/.git/'))return json(res,404,{error:'Not found'});
  const rel=(pathname==='/'?'index.html':(pathname==='/admin'||pathname==='/admin/'?'admin/index.html':pathname.replace(/^\/+/,''))),file=path.resolve(ROOT,rel);if(!file.startsWith(ROOT+path.sep)&&file!==ROOT)return json(res,403,{error:'Forbidden'});
  if(!fs.existsSync(file)||!fs.statSync(file).isFile())return json(res,404,{error:'Not found'});
  const ext=path.extname(file).toLowerCase(),stat=fs.statSync(file);res.writeHead(200,{'Content-Type':mimeTypes[ext]||'application/octet-stream','Content-Length':stat.size,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':ext==='.html'?'no-cache':'public, max-age=3600'});if(req.method==='HEAD')return res.end();fs.createReadStream(file).pipe(res);
}
http.createServer((req,res)=>handler(req,res).catch(err=>{if(!res.headersSent)json(res,err.status||500,{error:err.status?err.message:'Внутренняя ошибка сервера'});else res.destroy();})).listen(PORT,()=>console.log(`Exhibition server running at http://localhost:${PORT}`));
