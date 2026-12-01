const j=(d,s=200,h={})=>new Response(JSON.stringify(d),{status:s,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...h}});
const t=(d,s=200,h={})=>new Response(d,{status:s,headers:{"content-type":"text/plain; charset=utf-8",...h}});
const id=p=>p+"_"+crypto.randomUUID().replaceAll("-","");
const now=()=>new Date().toISOString();
const deadlineFromCreatedAt=value=>{if(!value)return null;const raw=String(value);const date=new Date(raw.includes("T")?raw:raw.replace(" ","T")+"Z");return Number.isNaN(date.getTime())?null:new Date(date.getTime()+10*60*1000).toISOString();};
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll("+","-").replaceAll("/","_").replace(/=+$/g,"");
const sha=async s=>b64(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)));
const cookie=(r,n)=>((r.headers.get("Cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith(n+"="))||"").slice(n.length+1);
const setCookie=(v,minutes=720)=>"qonline_session="+v+"; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age="+Math.max(300,Number(minutes)*60);
const delCookie="qonline_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0";
const baht=n=>Number(n||0)/100;
const err=(m,s=400)=>Object.assign(new Error(m),{status:s});
const statusLabel=s=>({WAITING:"รอเรียกคิว",CALLED:"กำลังเรียกคิว",IN_PROGRESS:"กำลังให้บริการ",COMPLETED:"เสร็จสิ้น",SKIPPED:"ข้ามคิว",CANCELLED:"ยกเลิก",NO_SHOW:"ไม่มาตามเรียก"}[s]||s);
const SETTING_DEFAULTS={
 store_name:"e-Q ดูดวงออนไลน์",store_description:"บริการออนไลน์ผ่าน TikTok Live",store_logo_object_key:"",favicon_object_key:"",banner_object_key:"",
 contact_phone:"",contact_email:"",tiktok_username:"",tiktok_url:"",line_oa_url:"",
 queue_prefix:"Q",queue_start_number:"1",max_queue_per_session:"0",booking_advance_minutes:"10080",booking_expiry_minutes:"10",avg_minutes_per_queue:"10",
 priority_queue_enabled:"0",free_queue_enabled:"1",manual_queue_enabled:"1",require_payment_before_queue:"1",skip_queue_rule:"end",
 payment_account_name:"",payment_account_number:"",promptpay_msisdn:"",promptpay_ewallet_id:"",qr_expiry_minutes:"10",verify_amount_enabled:"1",verify_recipient_enabled:"1",verify_duplicate_enabled:"1",refund_policy:"",payment_fee_percent:"0",
 primary_color:"#F4D03F",secondary_color:"#AED8F0",website_font:"ibm-plex-sans-thai",service_card_style:"standard",show_banner:"1",dark_mode_enabled:"0",show_hero_section:"1",show_sessions_section:"1",show_how_section:"1",
 session_timeout_minutes:"720",max_login_attempts:"8",login_lockout_minutes:"15",file_access_mode:"private-slips",timezone:"Asia/Bangkok"
};
const SETTING_KEYS=Object.keys(SETTING_DEFAULTS);
const BOOL_SETTING_KEYS=new Set(["priority_queue_enabled","free_queue_enabled","manual_queue_enabled","require_payment_before_queue","verify_amount_enabled","verify_recipient_enabled","verify_duplicate_enabled","show_banner","dark_mode_enabled","show_hero_section","show_sessions_section","show_how_section"]);
async function readSettings(env){
 const rows=await env.DB.prepare("SELECT setting_key,setting_value FROM app_settings").all();
 const settings={...SETTING_DEFAULTS};for(const row of rows.results||[])if(SETTING_KEYS.includes(row.setting_key))settings[row.setting_key]=row.setting_value;
 return settings;
}
async function saveSettingValues(env,values){
 const statements=[];
 for(const [key,value] of Object.entries(values))if(SETTING_KEYS.includes(key)){
  let text=String(value??"");if(BOOL_SETTING_KEYS.has(key))text=["1","true","on","yes"].includes(text.toLowerCase())?"1":"0";
  statements.push(env.DB.prepare("INSERT INTO app_settings(setting_key,setting_value,updated_at) VALUES(?,?,?) ON CONFLICT(setting_key) DO UPDATE SET setting_value=excluded.setting_value,updated_at=excluded.updated_at").bind(key,text,now()));
 }
 if(statements.length)await env.DB.batch(statements);
}
const equalSecret=(provided,expected)=>{
 const a=new TextEncoder().encode(String(provided||"")),b=new TextEncoder().encode(String(expected||""));let diff=a.length^b.length;
 for(let i=0;i<Math.max(a.length,b.length);i++)diff|=(a[i]||0)^(b[i]||0);return diff===0;
};
async function hashPassword(password){
 const iterations=100000,salt=crypto.getRandomValues(new Uint8Array(16));
 const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);
 const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt,iterations,hash:"SHA-256"},key,256);
 return "pbkdf2$"+iterations+"$"+b64(salt)+"$"+b64(new Uint8Array(bits));
}
async function staticFile(env,path){
 const pages=["/","/dashboard","/dashboard/","/services","/booking","/live","/reviews","/help","/contact","/terms","/privacy"];
 const isPage=pages.includes(path)||path.startsWith("/queue/");
 const key=isPage?"site/index.html":"site"+path;
 const obj=await env.ASSETS.get(key);if(!obj)return t("Not Found",404);
 const ext=path.split(".").pop().toLowerCase();
 const type=ext==="css"?"text/css; charset=utf-8":ext==="js"?"text/javascript; charset=utf-8":ext==="svg"?"image/svg+xml":ext==="png"?"image/png":ext==="jpg"||ext==="jpeg"?"image/jpeg":ext==="webp"?"image/webp":"text/html; charset=utf-8";
 return new Response(obj.body,{headers:{"content-type":obj.httpMetadata?.contentType||type,"cache-control":isPage?"no-store":"public, max-age=3600","x-content-type-options":"nosniff","content-security-policy":"default-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self' 'unsafe-inline'; connect-src 'self'"}});
}
async function pwOk(password,encoded){
 if(!encoded||!encoded.startsWith("pbkdf2$"))return false;
 const p=encoded.split("$");if(p.length!==4)return false;
 const salt=Uint8Array.from(atob(p[2].replaceAll("-","+").replaceAll("_","/")),c=>c.charCodeAt(0));
 const expected=Uint8Array.from(atob(p[3].replaceAll("-","+").replaceAll("_","/")),c=>c.charCodeAt(0));
 const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);
 const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt,iterations:Number(p[1]),hash:"SHA-256"},key,expected.length*8);
 const actual=new Uint8Array(bits);let diff=0;for(let i=0;i<actual.length;i++)diff|=actual[i]^expected[i];return diff===0;
}
async function audit(env,actor,action,type,entity,meta={}){
 await env.DB.prepare("INSERT INTO audit_logs(id,actor,action,entity_type,entity_id,metadata_json,created_at) VALUES(?,?,?,?,?,?,?)")
 .bind(id("audit"),actor,action,type,entity||null,JSON.stringify(meta),now()).run();
}
async function auth(r,env){
 const token=cookie(r,"qonline_session");if(!token)return null;
 const row=await env.DB.prepare("SELECT id FROM admin_sessions WHERE token_hash=? AND expires_at>?").bind(await sha(token),now()).first();
 if(!row)return null;await env.DB.prepare("UPDATE admin_sessions SET last_seen_at=? WHERE id=?").bind(now(),row.id).run();return {actor:"admin",id:row.id};
}
async function needAdmin(r,env){const a=await auth(r,env);if(!a)throw err("กรุณาเข้าสู่ระบบผู้ดูแลก่อน",401);return a;}
async function ticket(env,b){
 const old=await env.DB.prepare("SELECT id,ticket_no,queue_sequence,status FROM queue_tickets WHERE booking_id=?").bind(b.id).first();if(old)return old;
 const cfg=await readSettings(env),prefix=String(cfg.queue_prefix||"Q").replace(/[^A-Za-z0-9ก-๙_-]/g,"").slice(0,8)||"Q",start=Math.max(1,Number(cfg.queue_start_number)||1),max=Number(cfg.max_queue_per_session)||0;
 const s=await env.DB.prepare("UPDATE live_sessions SET queue_counter=queue_counter+1,updated_at=? WHERE id=? AND (max_queue IS NULL OR queue_counter<max_queue) AND (?<=0 OR queue_counter<?) RETURNING queue_counter").bind(now(),b.live_session_id,max,max).first();
 if(!s)throw err("รอบให้บริการเต็มแล้ว",409);
 const n=Number(s.queue_counter),no=prefix+"-"+String(n+start-1).padStart(3,"0"),token=b.public_token||b64(crypto.getRandomValues(new Uint8Array(24))),qid=id("ticket");
 await env.DB.prepare("INSERT INTO queue_tickets(id,booking_id,live_session_id,ticket_no,queue_sequence,status,created_at,public_token) VALUES(?,?,?,?,?,'WAITING',?,?)").bind(qid,b.id,b.live_session_id,no,n,now(),token).run();
 await env.DB.prepare("INSERT INTO queue_events(id,queue_ticket_id,event_type,actor,metadata_json,created_at) VALUES(?,?,?,?,?,?)").bind(id("qevt"),qid,"TICKET_CREATED","system",JSON.stringify({ticketNo:no}),now()).run();
 return {id:qid,ticket_no:no,queue_sequence:n,status:"WAITING"};
}
async function expirePendingBookings(env,bookingId=null){
 const cfg=await readSettings(env),expiryMinutes=Math.min(1440,Math.max(1,Number(cfg.booking_expiry_minutes)||10));
 const base="SELECT b.id AS booking_id,b.booking_no,p.id AS payment_id,q.id AS queue_id FROM bookings b JOIN payments p ON p.booking_id=b.id LEFT JOIN queue_tickets q ON q.booking_id=b.id AND q.status IN('WAITING','CALLED') WHERE b.status IN('PENDING_PAYMENT','VERIFYING') AND p.status IN('PENDING','VERIFYING','REJECTED','DUPLICATE','FAILED') AND julianday(COALESCE(p.expires_at,datetime(p.created_at,'+' || ? || ' minutes'))) <= julianday(?)";
 const query=bookingId?env.DB.prepare(base+" AND b.id=?").bind(expiryMinutes,now(),bookingId):env.DB.prepare(base).bind(expiryMinutes,now());
 const expired=await query.all();let count=0;
 for(const row of expired.results||[]){
  const stamp=now();
  const results=await env.DB.batch([
   env.DB.prepare("UPDATE queue_tickets SET status='CANCELLED' WHERE booking_id=? AND status IN('WAITING','CALLED') AND EXISTS(SELECT 1 FROM bookings b JOIN payments p ON p.booking_id=b.id WHERE b.id=? AND b.status IN('PENDING_PAYMENT','VERIFYING') AND p.status IN('PENDING','VERIFYING','REJECTED','DUPLICATE','FAILED'))").bind(row.booking_id,row.booking_id),
   env.DB.prepare("UPDATE bookings SET status='EXPIRED',payment_status='EXPIRED',cancelled_at=?,updated_at=? WHERE id=? AND status IN('PENDING_PAYMENT','VERIFYING')").bind(stamp,stamp,row.booking_id),
   env.DB.prepare("UPDATE payments SET status='FAILED',rejection_reason='หมดเวลาชำระเงินภายใน 10 นาที',verified_at=? WHERE id=? AND status IN('PENDING','VERIFYING','REJECTED','DUPLICATE','FAILED')").bind(stamp,row.payment_id)
  ]);
  if(Number(results[1]?.meta?.changes||0)){
   if(row.queue_id)await env.DB.prepare("INSERT INTO queue_events(id,queue_ticket_id,event_type,actor,metadata_json,created_at) VALUES(?,?,'PAYMENT_EXPIRED','system',?,?)").bind(id('qevt'),row.queue_id,JSON.stringify({reason:'PAYMENT_TIMEOUT'}),stamp).run();
   await audit(env,'system','BOOKING_PAYMENT_EXPIRED','booking',row.booking_id,{bookingNo:row.booking_no});count++;
  }
 }
 return count;
}
function bookingDisplayStatus(booking,queue){
 if(booking.status==='EXPIRED')return 'หมดเวลาชำระเงิน — รายการถูกยกเลิก';
 if(booking.status==='CANCELLED')return 'ยกเลิกการจอง';
 if(booking.status==='COMPLETED'||queue?.status==='COMPLETED')return 'ให้บริการเสร็จสิ้น';
 if(booking.status==='VERIFYING')return 'กำลังตรวจสอบการชำระเงิน';
 if(booking.status==='PENDING_PAYMENT')return 'รอชำระเงิน';
 if(queue?.status==='WAITING')return 'รอเรียกคิว';
 if(queue?.status==='CALLED')return 'กำลังเรียกคิว';
 if(queue?.status==='IN_PROGRESS')return 'กำลังให้บริการ';
 if(queue?.status==='SKIPPED')return 'ข้ามคิว';
 if(queue?.status==='NO_SHOW')return 'ไม่มาตามเวลาที่เรียก';
 if(booking.status==='PAID')return 'ยืนยันการจองแล้ว';
 return 'กำลังดำเนินการ';
}
async function createBooking(r,env){
 const x=await r.json();for(const k of ["serviceId","sessionId","displayName"])if(!String(x[k]||"").trim())throw err("กรุณากรอกข้อมูลที่จำเป็นให้ครบ");
 const idem=String(x.idempotencyKey||"").slice(0,100);
 if(idem){const old=await env.DB.prepare("SELECT b.booking_no,b.public_token,b.price_satang,b.service_name_snapshot,p.expires_at,p.created_at AS payment_created_at FROM bookings b LEFT JOIN payments p ON p.booking_id=b.id WHERE b.idempotency_key=?").bind(idem).first();if(old)return {bookingNo:old.booking_no,publicToken:old.public_token,amountSatang:old.price_satang,serviceName:old.service_name_snapshot,isFree:Number(old.price_satang)===0,paymentExpiresAt:old.expires_at||deadlineFromCreatedAt(old.payment_created_at),reused:true};}
 const s=await env.DB.prepare("SELECT * FROM services WHERE id=? AND is_active=1 AND deleted_at IS NULL").bind(x.serviceId).first();if(!s)throw err("ไม่พบบริการหรือบริการปิดรับจองแล้ว",404);
 const live=await env.DB.prepare("SELECT * FROM live_sessions WHERE id=? AND booking_open=1 AND status IN('OPEN','LIVE')").bind(x.sessionId).first();if(!live)throw err("รอบให้บริการนี้ปิดรับจองแล้ว",409);
 if(live.booking_closes_at&&new Date(live.booking_closes_at).getTime()<Date.now())throw err("รอบนี้หมดเวลารับจองแล้ว",409);
 const cfg=await readSettings(env),advanceMinutes=Math.max(0,Number(cfg.booking_advance_minutes)||0);
 if(advanceMinutes>0&&new Date(live.starts_at).getTime()-Date.now()>advanceMinutes*60000)throw err("ยังไม่เปิดช่วงเวลารับจองของรอบนี้",409);
 const price=s.is_free?0:Number(s.price_satang||0);if(!s.is_free&&price<=0)throw err("ราคาบริการไม่ถูกต้อง");
 const display=String(x.displayName).trim().slice(0,80),handle=String(x.tiktokUsername||"").trim().replace(/^@/,"").slice(0,80),phone=String(x.phone||"").slice(0,30),line=String(x.lineId||"").slice(0,80);
 let c=handle?await env.DB.prepare("SELECT id FROM customers WHERE lower(tiktok_username)=lower(?) AND deleted_at IS NULL LIMIT 1").bind(handle).first():null;
 if(!c&&phone)c=await env.DB.prepare("SELECT id FROM customers WHERE display_name=? AND phone=? AND deleted_at IS NULL LIMIT 1").bind(display,phone).first();
 const cid=c?c.id:id("cus");if(c)await env.DB.prepare("UPDATE customers SET display_name=?,phone=?,line_id=?,updated_at=? WHERE id=?").bind(display,phone,line,now(),cid).run();
 const bid=id("book"),pid=id("pay"),publicToken=b64(crypto.getRandomValues(new Uint8Array(24))),bookingNo="QO-"+new Date().toISOString().slice(2,10).replaceAll("-","")+"-"+crypto.randomUUID().slice(0,4).toUpperCase();
 if(price===0&&cfg.free_queue_enabled!=="1")throw err("ขณะนี้ปิดรับคิวบริการฟรี",409);
 const bookStatus=price===0?"PAID":"PENDING_PAYMENT";
 const expiryMinutes=Math.min(1440,Math.max(1,Number(cfg.booking_expiry_minutes)||10));
 const paymentExpiresAt=price===0?null:new Date(Date.now()+expiryMinutes*60*1000).toISOString();
 const stmts=[];
 if(!c)stmts.push(env.DB.prepare("INSERT INTO customers(id,tiktok_username,display_name,phone,line_id,created_at,updated_at) VALUES(?,?,?,?,?,?,?)").bind(cid,handle,display,phone,line,now(),now()));
 stmts.push(env.DB.prepare("INSERT INTO bookings(id,booking_no,live_session_id,customer_id,service_id,service_name_snapshot,price_satang,question,allow_live_reading,status,created_at,paid_at,updated_at,public_token,idempotency_key,payment_status,contact_line) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(bid,bookingNo,live.id,cid,s.id,s.name,price,String(x.question||"").slice(0,1500),x.allowLiveReading===false?0:1,bookStatus,now(),price===0?now():null,now(),publicToken,idem||null,price===0?"PAID":"UNPAID",line));
 if(price>0)stmts.push(env.DB.prepare("INSERT INTO payments(id,booking_id,amount_satang,provider,status,created_at,expires_at) VALUES(?,?,?,'THUNDER','PENDING',?,?)").bind(pid,bid,price,now(),paymentExpiresAt));
 await env.DB.batch(stmts);
 let ticketNo=null;if(price===0||cfg.require_payment_before_queue!=="1"){const q=await ticket(env,{id:bid,live_session_id:live.id,public_token:publicToken});ticketNo=q.ticket_no;}
 await audit(env,"customer","BOOKING_CREATED","booking",bid,{bookingNo,service:s.name,amountSatang:price});
 return {bookingNo,publicToken,amountSatang:price,serviceName:s.name,isFree:price===0,ticketNo,paymentExpiresAt};
}
async function makeQr(env,no,token){
 const first=await env.DB.prepare("SELECT * FROM bookings WHERE booking_no=? AND public_token=?").bind(no,token).first();if(!first)throw err("ไม่พบรายการจอง",404);
 await expirePendingBookings(env,first.id);
 const b=await env.DB.prepare("SELECT * FROM bookings WHERE id=?").bind(first.id).first();
 if(b.status==="EXPIRED")throw err("หมดเวลาชำระเงินแล้ว รายการจองถูกยกเลิก",409);
 if(Number(b.price_satang)===0)throw err("รายการนี้เป็นบริการฟรี",409);
 const p=await env.DB.prepare("SELECT * FROM payments WHERE booking_id=?").bind(b.id).first();if(!p)throw err("ไม่พบรายการชำระเงิน",404);
 if(p.status==="PAID")throw err("รายการนี้ชำระเงินแล้ว",409);
 if(p.status==="VERIFYING")throw err("ระบบกำลังตรวจสอบการชำระเงิน กรุณารอผลตรวจสอบ",409);
 if(p.expires_at&&new Date(p.expires_at).getTime()<=Date.now()){await expirePendingBookings(env,b.id);throw err("หมดเวลาชำระเงินแล้ว รายการจองถูกยกเลิก",409);}
 const cfg=await readSettings(env);
 const existingExpiry=p.qr_expires_at||p.expires_at;
 if(p.qr_image_object_key&&existingExpiry&&new Date(existingExpiry).getTime()>Date.now()){
  const savedQr=await env.ASSETS.get(p.qr_image_object_key);
  if(savedQr){
   const mime=savedQr.httpMetadata?.contentType||"image/png",bytes=new Uint8Array(await savedQr.arrayBuffer());
   let binary="";for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,Math.min(i+8192,bytes.length)));
   return {qrImage:"data:"+mime+";base64,"+btoa(binary),expiresAt:existingExpiry,amountSatang:p.amount_satang,mimeType:mime,reused:true};
  }
 }
 const eWalletId=String(cfg.promptpay_ewallet_id||"").replace(/\s+/g,"");
 const promptpay=env.THUNDER_PROMPTPAY_MSISDN||cfg.promptpay_msisdn;
 if(eWalletId&&!/^\d{15}$/.test(eWalletId))throw err("E-Wallet ID ต้องเป็นตัวเลข 15 หลัก");
 if(!env.THUNDER_API_KEY||(!eWalletId&&!promptpay))throw err("กรุณาตั้งค่า E-Wallet ID หรือ PromptPay ID / เบอร์พร้อมเพย์ และ Thunder API Key",503);
 const qrRecipient=eWalletId?{eWalletId}:{msisdn:promptpay};
 const res=await fetch("https://api.thunder.in.th/v1/qr/generate",{method:"POST",headers:{"Authorization":"Bearer "+env.THUNDER_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({type:"PROMPTPAY",...qrRecipient,amount:baht(p.amount_satang)})});
 const data=await res.json().catch(()=>({}));if(!res.ok||data.status!==200||!data.data?.image||!data.data?.payload)throw err(data.message||"Thunder ไม่สามารถสร้าง QR Code ได้",502);
 const qrMinutes=Math.min(1440,Math.max(1,Number(cfg.qr_expiry_minutes)||10));const candidateExpiry=new Date(Date.now()+qrMinutes*60000).toISOString();const qrExpiresAt=p.expires_at&&new Date(p.expires_at).getTime()<new Date(candidateExpiry).getTime()?p.expires_at:candidateExpiry;
 const mime=data.data.mime||"image/png";
 const imageBytes=Uint8Array.from(atob(data.data.image),c=>c.charCodeAt(0));
 const qrKey="private/payment-qr/"+b.booking_no+"/"+id("qr");
 await env.ASSETS.put(qrKey,imageBytes,{httpMetadata:{contentType:mime},customMetadata:{bookingNo:b.booking_no,paymentId:p.id}});
 await env.DB.prepare("UPDATE payments SET qr_payload=?,qr_image_object_key=?,qr_expires_at=?,status='PENDING' WHERE id=?").bind(data.data.payload,qrKey,qrExpiresAt,p.id).run();
 return {qrImage:"data:"+mime+";base64,"+data.data.image,expiresAt:qrExpiresAt,amountSatang:p.amount_satang,mimeType:mime,reused:false};
}
async function verifySlip(r,env,no){
 const form=await r.formData(),token=String(form.get("token")||""),file=form.get("slip");
 if(!file||typeof file.arrayBuffer!=="function")throw err("กรุณาเลือกไฟล์สลิป");
 if(file.size<1||file.size>4*1024*1024)throw err("ไฟล์สลิปต้องมีขนาดไม่เกิน 4 MB");
 if(!["image/png","image/jpeg"].includes(file.type))throw err("รองรับเฉพาะไฟล์ PNG และ JPG");
 const b=await env.DB.prepare("SELECT b.*,p.id AS payment_id,p.amount_satang,p.status AS pay_status,p.slip_hash,p.slip_object_key FROM bookings b JOIN payments p ON p.booking_id=b.id WHERE b.booking_no=? AND b.public_token=?").bind(no,token).first();
 if(!b)throw err("ไม่พบรายการจอง",404);
 await expirePendingBookings(env,b.id);
 const refreshed=await env.DB.prepare("SELECT b.status,p.status AS pay_status,p.expires_at FROM bookings b JOIN payments p ON p.booking_id=b.id WHERE b.id=?").bind(b.id).first();
 if(refreshed?.status==="EXPIRED"||(refreshed?.expires_at&&new Date(refreshed.expires_at).getTime()<=Date.now()))throw err("หมดเวลาชำระเงินแล้ว รายการจองถูกยกเลิก",409);
 if(refreshed?.pay_status==="PAID"||refreshed?.status==="PAID")throw err("รายการนี้ชำระเงินแล้ว",409);
 if(refreshed?.pay_status==="VERIFYING"||refreshed?.status==="VERIFYING")throw err("ได้รับสลิปแล้วและกำลังตรวจสอบ กรุณารอผลตรวจสอบก่อนส่งซ้ำ",409);
 if(!env.THUNDER_API_KEY)throw err("ระบบตรวจสอบสลิปยังไม่พร้อม กรุณาแจ้งเจ้าหน้าที่ตั้งค่า Thunder API Key ก่อนส่งสลิป",503);

 const bytes=new Uint8Array(await file.arrayBuffer());
 const png=bytes.length>=8&&bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71&&bytes[4]===13&&bytes[5]===10&&bytes[6]===26&&bytes[7]===10;
 const jpeg=bytes.length>=3&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
 if((file.type==="image/png"&&!png)||(file.type==="image/jpeg"&&!jpeg))throw err("ไฟล์ภาพไม่ตรงกับชนิดไฟล์หรือไฟล์เสียหาย");
 const digest=await crypto.subtle.digest("SHA-256",bytes),hash=Array.from(new Uint8Array(digest)).map(v=>v.toString(16).padStart(2,"0")).join("");
 const claim=await env.DB.prepare("INSERT INTO slip_fingerprints(slip_hash,payment_id,result_status,response_json,created_at,updated_at) VALUES(?,?,'PROCESSING','{}',?,?) ON CONFLICT(slip_hash) DO NOTHING").bind(hash,b.payment_id,now(),now()).run();
 if(!Number(claim.meta?.changes||0)){
  const previous=await env.DB.prepare("SELECT payment_id,result_status FROM slip_fingerprints WHERE slip_hash=?").bind(hash).first();
  if(previous?.payment_id===b.payment_id&&previous.result_status==="ERROR"){
   await env.DB.prepare("UPDATE slip_fingerprints SET result_status='PROCESSING',response_json='{}',updated_at=? WHERE slip_hash=? AND result_status='ERROR'").bind(now(),hash).run();
  }else if(previous?.result_status==="PROCESSING"&&previous.payment_id===b.payment_id){
   throw err("กำลังตรวจสอบสลิปภาพนี้อยู่ กรุณารอผลตรวจสอบ",409);
  }else{
   const reason="ตรวจพบไฟล์สลิปซ้ำกับรายการที่เคยส่งเข้าระบบแล้ว";
   await env.DB.batch([
    env.DB.prepare("UPDATE payments SET status='DUPLICATE',slip_hash=?,rejection_reason=?,verified_at=?,duplicate_checked=1 WHERE id=? AND status<>'PAID'").bind(hash,reason,now(),b.payment_id),
    env.DB.prepare("UPDATE bookings SET status='PENDING_PAYMENT',payment_status='DUPLICATE',updated_at=? WHERE id=? AND status IN('PENDING_PAYMENT','VERIFYING')").bind(now(),b.id)
   ]);
   await audit(env,"system","SLIP_DUPLICATE_HASH","payment",b.payment_id,{bookingNo:b.booking_no,slipHash:hash});
   return {success:true,status:"DUPLICATE",message:"สลิปนี้ถูกส่งเข้าระบบไปแล้วหรือถูกใช้กับรายการอื่น กรุณาใช้สลิปของธุรกรรมใหม่เท่านั้น"};
  }
 }

 const key="private/payment-slips/"+b.booking_no+"/"+id("slip");
 try{
  await env.ASSETS.put(key,bytes,{httpMetadata:{contentType:file.type},customMetadata:{bookingNo:b.booking_no,sha256:hash}});
 }catch(e){
  await env.DB.prepare("UPDATE slip_fingerprints SET result_status='ERROR',response_json=?,updated_at=? WHERE slip_hash=?").bind(JSON.stringify({error:"R2_UPLOAD_FAILED"}),now(),hash).run();
  throw err("ไม่สามารถจัดเก็บไฟล์สลิปได้ กรุณาลองใหม่อีกครั้ง",503);
 }
 const started=now();
 const paymentStart=await env.DB.prepare("UPDATE payments SET slip_object_key=?,slip_hash=?,uploaded_at=?,status='VERIFYING',rejection_reason=NULL,verified_at=NULL WHERE id=? AND status IN('PENDING','FAILED','REJECTED','DUPLICATE')").bind(key,hash,started,b.payment_id).run();
 if(!Number(paymentStart.meta?.changes||0)){
  await env.DB.prepare("UPDATE slip_fingerprints SET result_status='ERROR',updated_at=? WHERE slip_hash=?").bind(now(),hash).run();
  throw err("สถานะการชำระเงินเปลี่ยนไปแล้ว กรุณารีเฟรชหน้าติดตามสถานะ",409);
 }
 await env.DB.prepare("UPDATE bookings SET status='VERIFYING',payment_status='VERIFYING',updated_at=? WHERE id=? AND status='PENDING_PAYMENT'").bind(started,b.id).run();

 const finishFailure=async({paymentStatus,fingerprintStatus,reason,result=null,reference=null,amountMatched=null,receiverMatched=null,duplicateChecked=0})=>{
  const stamp=now(),json=JSON.stringify(result||{message:reason}).slice(0,12000);
  const applyFailure=async(refValue,statusValue,fingerprintValue,reasonValue,jsonValue)=>env.DB.batch([
   env.DB.prepare("UPDATE payments SET status=?,provider_reference=?,verification_result_json=?,verified_at=?,rejection_reason=?,receiver_matched=?,amount_matched=?,duplicate_checked=? WHERE id=? AND status='VERIFYING'").bind(statusValue,refValue,jsonValue,stamp,reasonValue,receiverMatched,amountMatched,duplicateChecked,b.payment_id),
   env.DB.prepare("UPDATE bookings SET status='PENDING_PAYMENT',payment_status=?,updated_at=? WHERE id=? AND status='VERIFYING'").bind(statusValue,stamp,b.id),
   env.DB.prepare("UPDATE slip_fingerprints SET provider_reference=?,result_status=?,response_json=?,updated_at=? WHERE slip_hash=?").bind(refValue,fingerprintValue,jsonValue,stamp,hash)
  ]);
  try{await applyFailure(reference,paymentStatus,fingerprintStatus,reason,json);}
  catch(e){
   if(!reference||!/UNIQUE constraint failed: slip_fingerprints\.provider_reference/i.test(String(e.message||e)))throw e;
   paymentStatus="DUPLICATE";fingerprintStatus="DUPLICATE";reason="เลขอ้างอิงธุรกรรมนี้ถูกใช้กับรายการอื่นแล้ว ไม่สามารถใช้สลิปนี้ซ้ำได้";reference=null;
   const duplicateJson=JSON.stringify({duplicateReference:true,detail:result||null}).slice(0,12000);
   await applyFailure(null,paymentStatus,fingerprintStatus,reason,duplicateJson);
  }
  const data=result?.data||{},ref=data.rawSlip?.transRef||data.transRef||reference||null;
  await env.DB.prepare("INSERT OR IGNORE INTO slip_verifications(id,payment_id,provider_reference,is_duplicate,amount_satang,receiver_matched,amount_matched,response_json,created_at) VALUES(?,?,?,?,?,?,?,?,?)").bind(id("verify"),b.payment_id,ref,duplicateChecked?1:0,Number.isFinite(Number(data.amountInSlip))?Math.round(Number(data.amountInSlip)*100):null,receiverMatched,amountMatched,json,stamp).run();
  await audit(env,"system","SLIP_AUTO_VERIFICATION_"+paymentStatus,"payment",b.payment_id,{bookingNo:b.booking_no,reason,reference:ref});
  return {success:true,status:paymentStatus,message:reason};
 };

 const payload=new FormData();
 payload.append("image",new Blob([bytes],{type:file.type}),file.name||"slip");
 payload.append("remark","Q-Online "+b.booking_no);
 payload.append("matchAccount","true");
 payload.append("matchAmount",String(baht(b.amount_satang)));
 payload.append("checkDuplicate","true");
 let vr,result;
 try{
  vr=await fetch("https://api.thunder.in.th/v2/verify/bank",{method:"POST",headers:{Authorization:"Bearer "+env.THUNDER_API_KEY},body:payload});
  result=await vr.json().catch(()=>null);
 }catch(e){
  await audit(env,"system","SLIP_VERIFY_NETWORK_ERROR","payment",b.payment_id,{message:String(e.message||e)});
  return finishFailure({paymentStatus:"FAILED",fingerprintStatus:"ERROR",reason:"ไม่สามารถเชื่อมต่อระบบตรวจสอบสลิปได้ในขณะนี้ ยังไม่ถือว่าชำระเงินสำเร็จ กรุณาลองส่งตรวจอีกครั้ง",result:{error:"THUNDER_NETWORK_ERROR"}});
 }
 const errorCode=String(result?.error?.code||result?.code||"").toUpperCase();
 const errorMessage=String(result?.error?.message||result?.message||"");
 if(!vr.ok||result?.success!==true||!result?.data){
  if(errorCode==="SLIP_PENDING"){
   return finishFailure({paymentStatus:"FAILED",fingerprintStatus:"ERROR",reason:"ธนาคารกรุงเทพยังส่งข้อมูลธุรกรรมมาไม่ครบ กรุณารอประมาณ 5 นาทีแล้วส่งสลิปเดิมเพื่อตรวจสอบอีกครั้ง",result});
  }
  if(/DUPLICATE|ALREADY.*USED|ALREADY.*VERIFIED|สลิปซ้ำ/i.test(errorCode+" "+errorMessage)){
   return finishFailure({paymentStatus:"DUPLICATE",fingerprintStatus:"DUPLICATE",reason:"Thunder ตรวจพบว่าสลิปนี้ถูกใช้ไปแล้ว ไม่สามารถนำมาชำระซ้ำได้",result,duplicateChecked:1});
  }
  if(vr.status===404||errorCode==="SLIP_NOT_FOUND"||errorCode==="INVALID_SLIP"){
   return finishFailure({paymentStatus:"REJECTED",fingerprintStatus:"REJECTED",reason:"Thunder ไม่พบข้อมูลธุรกรรมหรือสลิปไม่ถูกต้อง กรุณาอัปโหลดสลิปธนาคารต้นฉบับ",result});
  }
  await audit(env,"system","SLIP_VERIFY_PROVIDER_ERROR","payment",b.payment_id,{httpStatus:vr.status,code:errorCode,message:errorMessage});
  return finishFailure({paymentStatus:"FAILED",fingerprintStatus:"ERROR",reason:"ระบบตรวจสอบสลิปขัดข้องหรือโควต้าตรวจสอบไม่พร้อม รายการนี้ยังไม่ถือว่าชำระเงินสำเร็จ กรุณาลองใหม่อีกครั้ง",result:result||{httpStatus:vr.status}});
 }

 const d=result.data||{},raw=d.rawSlip||{},ref=String(raw.transRef||d.transRef||"").trim();
 const expected=baht(b.amount_satang);
 const amountValue=Number(d.amountInSlip??raw.amount?.local?.amount??raw.amount?.amount);
 const amountOk=d.isAmountMatched===true&&Number.isFinite(amountValue)&&Math.round(amountValue*100)===Math.round(expected*100);
 const verifyCfg=await readSettings(env);
 const accountOk=!!(d.matchedAccount&&typeof d.matchedAccount==="object"&&d.matchedAccount.bankNumber);
 const duplicate=d.isDuplicate===true;
 const isThai=raw.countryCode==="TH";
 if(duplicate){
  return finishFailure({paymentStatus:"DUPLICATE",fingerprintStatus:"DUPLICATE",reason:"Thunder ตรวจพบสลิปซ้ำ ธุรกรรมนี้ถูกใช้หรือเคยตรวจสอบแล้ว",result,reference:null,amountMatched:amountOk?1:0,receiverMatched:accountOk?1:0,duplicateChecked:1});
 }
 if(ref){
  const used=await env.DB.prepare("SELECT payment_id FROM slip_fingerprints WHERE provider_reference=? AND slip_hash<>? UNION SELECT payment_id FROM slip_verifications WHERE provider_reference=? AND payment_id<>? UNION SELECT id AS payment_id FROM payments WHERE provider_reference=? AND id<>? LIMIT 1").bind(ref,hash,ref,b.payment_id,ref,b.payment_id).first();
  if(used){
   return finishFailure({paymentStatus:"DUPLICATE",fingerprintStatus:"DUPLICATE",reason:"เลขอ้างอิงธุรกรรมนี้ถูกใช้กับรายการจองอื่นแล้ว ไม่สามารถใช้ซ้ำได้",result,reference:null,amountMatched:amountOk?1:0,receiverMatched:accountOk?1:0,duplicateChecked:1});
  }
 }
 if(!ref||!isThai||!Number.isFinite(amountValue)||amountValue<=0){
  return finishFailure({paymentStatus:"REJECTED",fingerprintStatus:"REJECTED",reason:"ข้อมูลธุรกรรมในสลิปไม่ครบถ้วนหรือไม่ใช่รายการโอนเงินในประเทศไทย กรุณาใช้สลิปธนาคารต้นฉบับ",result,reference:ref||null,amountMatched:amountOk?1:0,receiverMatched:accountOk?1:0,duplicateChecked:1});
 }
 const recipientRequired=verifyCfg.verify_recipient_enabled!=="0";
 if(!amountOk){
  return finishFailure({paymentStatus:"REJECTED",fingerprintStatus:"REJECTED",reason:"ยอดเงินในสลิปไม่ตรงกับยอดที่ต้องชำระ กรุณาตรวจสอบยอดและอัปโหลดสลิปที่ถูกต้อง",result,reference:ref,amountMatched:0,receiverMatched:accountOk?1:0,duplicateChecked:1});
 }
 if(recipientRequired&&!accountOk){
  return finishFailure({paymentStatus:"REJECTED",fingerprintStatus:"REJECTED",reason:"บัญชีผู้รับเงินในสลิปไม่ตรงกับบัญชีที่ลงทะเบียนตรวจสอบไว้ใน Thunder กรุณาตรวจสอบบัญชีรับเงิน",result,reference:ref,amountMatched:1,receiverMatched:0,duplicateChecked:1});
 }

 try{
  await env.DB.prepare("UPDATE slip_fingerprints SET provider_reference=?,response_json=?,updated_at=? WHERE slip_hash=? AND result_status='PROCESSING'").bind(ref,JSON.stringify(result).slice(0,12000),now(),hash).run();
 }catch(e){
  return finishFailure({paymentStatus:"DUPLICATE",fingerprintStatus:"DUPLICATE",reason:"เลขอ้างอิงธุรกรรมนี้ถูกบันทึกแล้ว ไม่สามารถนำสลิปมาใช้ซ้ำได้",result,amountMatched:1,receiverMatched:accountOk?1:0,duplicateChecked:1});
 }
 await env.DB.prepare("INSERT OR IGNORE INTO slip_verifications(id,payment_id,provider_reference,is_duplicate,amount_satang,receiver_matched,amount_matched,response_json,created_at) VALUES(?,?,?,?,?,?,?,?,?)").bind(id("verify"),b.payment_id,ref,0,Math.round(amountValue*100),accountOk?1:0,1,JSON.stringify(result).slice(0,12000),now()).run();
 const stamp=now();
 const changed=await env.DB.batch([
  env.DB.prepare("UPDATE payments SET status='PAID',provider_reference=?,verification_result_json=?,verified_at=?,paid_at=?,receiver_matched=?,amount_matched=1,duplicate_checked=1,rejection_reason=NULL WHERE id=? AND status='VERIFYING' AND (expires_at IS NULL OR julianday(expires_at)>julianday(?))").bind(ref,JSON.stringify(result).slice(0,12000),stamp,stamp,accountOk?1:0,b.payment_id,stamp),
  env.DB.prepare("UPDATE bookings SET status='PAID',payment_status='PAID',paid_at=?,updated_at=? WHERE id=? AND status='VERIFYING'").bind(stamp,stamp,b.id),
  env.DB.prepare("UPDATE slip_fingerprints SET result_status='VERIFIED',updated_at=? WHERE slip_hash=? AND result_status='PROCESSING'").bind(stamp,hash)
 ]);
 if(!Number(changed?.[0]?.meta?.changes||0)||!Number(changed?.[1]?.meta?.changes||0)){
  await expirePendingBookings(env,b.id);
  return {success:true,status:"FAILED",message:"ตรวจพบข้อมูลสลิปแล้ว แต่รายการจองหมดเวลาหรือสถานะเปลี่ยนก่อนยืนยัน กรุณาติดต่อเจ้าหน้าที่ตรวจสอบยอดเงิน"};
 }
 const q=await ticket(env,{id:b.id,live_session_id:b.live_session_id,public_token:b.public_token});
 await audit(env,"system","SLIP_AUTO_VERIFIED","payment",b.payment_id,{bookingNo:b.booking_no,reference:ref,amountSatang:b.amount_satang,receiverMatched:accountOk});
 return {success:true,status:"PAID",ticketNo:q.ticket_no,message:"ยืนยันคิวสำเร็จ"};
}

async function adminRoute(r,env,url,path,method){
 if(path==="/api/admin/login"&&method==="POST"){
  const cfg=await readSettings(env),ip=await sha(r.headers.get("CF-Connecting-IP")||"unknown");
  const lockout=Math.min(1440,Math.max(1,Number(cfg.login_lockout_minutes)||15)),limit=Math.min(100,Math.max(1,Number(cfg.max_login_attempts)||8));
  const count=await env.DB.prepare("SELECT COUNT(*) AS n FROM auth_attempts WHERE ip_hash=? AND succeeded=0 AND attempted_at>datetime('now','-' || ? || ' minutes')").bind(ip,lockout).first();
  if(Number(count?.n||0)>=limit)throw err("พยายามเข้าสู่ระบบหลายครั้ง กรุณารอ "+lockout+" นาที",429);
  const x=await r.json(),provided=String(x.password||"");
  const row=await env.DB.prepare("SELECT setting_value FROM app_settings WHERE setting_key='admin_password_hash'").first();
  const storedHash=row?.setting_value||"",storedIterations=Number(storedHash.split("$")[1]||0);
  let ok=false;
  if(storedHash.startsWith("pbkdf2$")&&storedIterations>0&&storedIterations<=100000)ok=await pwOk(provided,storedHash);
  else if(env.ADMIN_PASSWORD)ok=equalSecret(provided,env.ADMIN_PASSWORD);
  else {
   const fallback=env.ADMIN_PASSWORD_HASH||"",fallbackIterations=Number(fallback.split("$")[1]||0);
   if(fallbackIterations>100000)throw err("รหัสเดิมใช้ค่า PBKDF2 ที่ Cloudflare ไม่รองรับ กรุณาตั้งค่าใหม่ผ่านหน้าการตั้งค่า",503);
   ok=await pwOk(provided,fallback);
  }
  await env.DB.prepare("INSERT INTO auth_attempts(id,ip_hash,succeeded,attempted_at) VALUES(?,?,?,?)").bind(id("attempt"),ip,ok?1:0,now()).run();
  if(!ok)throw err("รหัสเข้าใช้งานไม่ถูกต้อง",401);
  const sessionMinutes=Math.min(10080,Math.max(5,Number(cfg.session_timeout_minutes)||720)),token=b64(crypto.getRandomValues(new Uint8Array(32))),session=id("sess");
  await env.DB.prepare("INSERT INTO admin_sessions(id,token_hash,expires_at,created_at,user_agent,ip_hash) VALUES(?,?,?,?,?,?)").bind(session,await sha(token),new Date(Date.now()+sessionMinutes*60000).toISOString(),now(),String(r.headers.get("User-Agent")||"").slice(0,255),ip).run();
  await audit(env,"admin","ADMIN_LOGIN","session",session);
  return j({success:true},200,{"set-cookie":setCookie(token,sessionMinutes)});
 }
 if(path==="/api/admin/logout"&&method==="POST"){
  const token=cookie(r,"qonline_session");if(token)await env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash=?").bind(await sha(token)).run();
  return j({success:true},200,{"set-cookie":delCookie});
 }
 const actor=await needAdmin(r,env);
 if(path==="/api/admin/me"&&method==="GET")return j({authenticated:true});
 if(path==="/api/admin/settings"&&method==="GET"){
  const settings=await readSettings(env),passwordRow=await env.DB.prepare("SELECT setting_value FROM app_settings WHERE setting_key='admin_password_hash'").first();
  const media={logo:settings.store_logo_object_key?"/api/media/settings/logo":null,favicon:settings.favicon_object_key?"/api/media/settings/favicon":null,banner:settings.banner_object_key?"/api/media/settings/banner":null};
  return j({settings,media,secretStatus:{adminPassword:!!env.ADMIN_PASSWORD||!!passwordRow?.setting_value,thunderApiKey:!!env.THUNDER_API_KEY,promptpay:!!env.THUNDER_PROMPTPAY_MSISDN||!!settings.promptpay_msisdn}});
 }
 if(path==="/api/admin/settings"&&method==="PUT"){
  const x=await r.json(),values={};
  for(const key of SETTING_KEYS)if(Object.prototype.hasOwnProperty.call(x,key))values[key]=x[key];
  if(values.primary_color&&!/^#[0-9a-fA-F]{6}$/.test(values.primary_color))throw err("สีหลักต้องอยู่ในรูปแบบ #RRGGBB");
  if(values.secondary_color&&!/^#[0-9a-fA-F]{6}$/.test(values.secondary_color))throw err("สีรองต้องอยู่ในรูปแบบ #RRGGBB");
  if(values.payment_fee_percent!==undefined&&(Number(values.payment_fee_percent)<0||Number(values.payment_fee_percent)>100))throw err("ค่าธรรมเนียมต้องอยู่ระหว่าง 0 ถึง 100");
  if(values.promptpay_ewallet_id!==undefined){
   values.promptpay_ewallet_id=String(values.promptpay_ewallet_id||"").replace(/\s+/g,"");
   if(values.promptpay_ewallet_id&&!/^\d{15}$/.test(values.promptpay_ewallet_id))throw err("E-Wallet ID ต้องเป็นตัวเลข 15 หลัก");
  }
  if(values.promptpay_msisdn!==undefined)values.promptpay_msisdn=String(values.promptpay_msisdn||"").replace(/\s+/g,"");
  const savedRecipient=await readSettings(env);
  const chosenWallet=values.promptpay_ewallet_id!==undefined?values.promptpay_ewallet_id:savedRecipient.promptpay_ewallet_id;
  const chosenPhone=values.promptpay_msisdn!==undefined?values.promptpay_msisdn:savedRecipient.promptpay_msisdn;
  if(chosenWallet&&chosenPhone)throw err("กรุณาเลือกใช้ E-Wallet ID หรือเบอร์ PromptPay เพียงอย่างเดียว");
  if(values.session_timeout_minutes!==undefined&&(Number(values.session_timeout_minutes)<5||Number(values.session_timeout_minutes)>10080))throw err("เวลา Session ต้องอยู่ระหว่าง 5 ถึง 10080 นาที");
  if(values.booking_expiry_minutes!==undefined&&(Number(values.booking_expiry_minutes)<1||Number(values.booking_expiry_minutes)>1440))throw err("เวลาหมดอายุการจองต้องอยู่ระหว่าง 1 ถึง 1440 นาที");
  for(const [key,value] of Object.entries(values))if(String(value??"").length>3000)throw err("ข้อมูลตั้งค่าบางรายการยาวเกินกำหนด");
  const recipientChanged=Object.prototype.hasOwnProperty.call(values,"promptpay_ewallet_id")||Object.prototype.hasOwnProperty.call(values,"promptpay_msisdn");
  if(recipientChanged){
   const stale=await env.DB.prepare("SELECT p.id,p.qr_image_object_key FROM payments p JOIN bookings b ON b.id=p.booking_id WHERE b.status IN('PENDING_PAYMENT','VERIFYING') AND p.status IN('PENDING','VERIFYING') AND p.qr_image_object_key IS NOT NULL").all();
   for(const row of stale.results||[])if(row.qr_image_object_key)await env.ASSETS.delete(row.qr_image_object_key).catch(()=>{});
   await env.DB.prepare("UPDATE payments SET qr_payload=NULL,qr_image_object_key=NULL,qr_expires_at=NULL WHERE id IN (SELECT p.id FROM payments p JOIN bookings b ON b.id=p.booking_id WHERE b.status IN('PENDING_PAYMENT','VERIFYING') AND p.status IN('PENDING','VERIFYING'))").run();
  }
  await saveSettingValues(env,values);await audit(env,actor.actor,"SETTINGS_UPDATED","settings",null,{keys:Object.keys(values),paymentRecipientChanged:recipientChanged});
  return j({success:true,updated:Object.keys(values).length});
 }
 if(path==="/api/admin/settings/change-password"&&method==="POST"){
  const x=await r.json(),current=String(x.currentPassword||""),next=String(x.newPassword||""),confirm=String(x.confirmPassword||"");
  if(next.length<8)throw err("รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร");
  if(next!==confirm)throw err("รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน");
  const row=await env.DB.prepare("SELECT setting_value FROM app_settings WHERE setting_key='admin_password_hash'").first();
  const stored=row?.setting_value||"",iterations=Number(stored.split("$")[1]||0);let valid=false;
  if(stored.startsWith("pbkdf2$")&&iterations>0&&iterations<=100000)valid=await pwOk(current,stored);
  else if(env.ADMIN_PASSWORD)valid=equalSecret(current,env.ADMIN_PASSWORD);
  else if(env.ADMIN_PASSWORD_HASH){const n=Number(env.ADMIN_PASSWORD_HASH.split("$")[1]||0);if(n>0&&n<=100000)valid=await pwOk(current,env.ADMIN_PASSWORD_HASH);}
  if(!valid)throw err("รหัสผ่านปัจจุบันไม่ถูกต้อง",401);
  const hash=await hashPassword(next);
  await env.DB.prepare("INSERT INTO app_settings(setting_key,setting_value,updated_at) VALUES('admin_password_hash',?,?) ON CONFLICT(setting_key) DO UPDATE SET setting_value=excluded.setting_value,updated_at=excluded.updated_at").bind(hash,now()).run();
  await audit(env,actor.actor,"ADMIN_PASSWORD_CHANGED","admin",actor.id);
  return j({success:true,message:"เปลี่ยนรหัสผ่านแล้ว"});
 }
 if(path==="/api/admin/settings/sessions"&&method==="GET"){
  const list=await env.DB.prepare("SELECT id,created_at,last_seen_at,expires_at,user_agent,CASE WHEN id=? THEN 1 ELSE 0 END AS current_session FROM admin_sessions WHERE expires_at>? ORDER BY last_seen_at DESC,created_at DESC").bind(actor.id,now()).all();
  return j({sessions:list.results||[]});
 }
 const revokeSession=path.match(/^\/api\/admin\/settings\/sessions\/([^/]+)$/);
 if(revokeSession&&method==="DELETE"){
  await env.DB.prepare("DELETE FROM admin_sessions WHERE id=?").bind(revokeSession[1]).run();
  await audit(env,actor.actor,"ADMIN_SESSION_REVOKED","session",revokeSession[1]);return j({success:true});
 }
 if(path==="/api/admin/settings/logout-all"&&method==="POST"){
  const result=await env.DB.prepare("DELETE FROM admin_sessions").run();
  await audit(env,actor.actor,"ADMIN_ALL_SESSIONS_REVOKED","session",null,{count:result.meta?.changes||0});
  return j({success:true,count:result.meta?.changes||0},200,{"set-cookie":delCookie});
 }
 if(path==="/api/admin/settings/login-history"&&method==="GET"){
  const rows=await env.DB.prepare("SELECT id,succeeded,attempted_at FROM auth_attempts ORDER BY attempted_at DESC LIMIT 100").all();
  return j({history:rows.results||[]});
 }
 const settingsMedia=path.match(/^\/api\/admin\/settings\/media\/(logo|favicon|banner)$/);
 if(settingsMedia&&method==="POST"){
  const form=await r.formData(),file=form.get("file");if(!file||typeof file.arrayBuffer!=="function")throw err("กรุณาเลือกไฟล์ภาพ");
  const limit=settingsMedia[1]==="favicon"?1024*1024:5*1024*1024;if(file.size<1||file.size>limit)throw err("ขนาดไฟล์ไม่ถูกต้อง");
  const extMap={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/x-icon":"ico","image/vnd.microsoft.icon":"ico"},ext=extMap[file.type];if(!ext)throw err("รองรับ JPG, PNG, WebP และ ICO");
  const bytes=new Uint8Array(await file.arrayBuffer());
  const valid=(file.type==="image/jpeg"&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255)||(file.type==="image/png"&&bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71)||(file.type==="image/webp"&&String.fromCharCode(...bytes.slice(8,12))==="WEBP")||((file.type==="image/x-icon"||file.type==="image/vnd.microsoft.icon")&&bytes[0]===0&&bytes[1]===0&&bytes[2]===1&&bytes[3]===0);
  if(!valid)throw err("ตรวจสอบเนื้อหาไฟล์ภาพไม่ผ่าน");
  const type=settingsMedia[1],key="public/settings/"+type+"/"+id(type)+"."+ext,settingKey=type+"_object_key";
  await env.ASSETS.put(key,bytes,{httpMetadata:{contentType:file.type},customMetadata:{assetType:type,uploadedBy:actor.actor}});
  const old=await env.DB.prepare("SELECT setting_value FROM app_settings WHERE setting_key=?").bind(settingKey).first();
  await env.DB.prepare("INSERT INTO app_settings(setting_key,setting_value,updated_at) VALUES(?,?,?) ON CONFLICT(setting_key) DO UPDATE SET setting_value=excluded.setting_value,updated_at=excluded.updated_at").bind(settingKey,key,now()).run();
  if(old?.setting_value?.startsWith("public/settings/"+type+"/"))await env.ASSETS.delete(old.setting_value).catch(()=>{});
  await audit(env,actor.actor,"SETTINGS_MEDIA_UPDATED","settings",type,{size:file.size,type:file.type});
  return j({success:true,url:"/api/media/settings/"+type});
 }
 if(settingsMedia&&method==="DELETE"&&settingsMedia[1]==="banner"){
  const settingKey="banner_object_key";
  const old=await env.DB.prepare("SELECT setting_value FROM app_settings WHERE setting_key=?").bind(settingKey).first();
  if(!old?.setting_value)return j({success:true,deleted:false,message:"ไม่มีภาพ Banner"});
  await env.DB.prepare("UPDATE app_settings SET setting_value='',updated_at=? WHERE setting_key=?").bind(now(),settingKey).run();
  if(old.setting_value.startsWith("public/settings/banner/"))await env.ASSETS.delete(old.setting_value).catch(()=>{});
  await audit(env,actor.actor,"SETTINGS_MEDIA_DELETED","settings","banner",{objectRemoved:true});
  return j({success:true,deleted:true,message:"ลบภาพ Banner แล้ว"});
 }

 if(path==="/api/admin/dashboard"&&method==="GET"){
  const todayDate=new Date(Date.now()+7*60*60*1000).toISOString().slice(0,10);
  const requestedDate=url.searchParams.get("date")||todayDate;
  const dateParts=requestedDate.split("-");
  if(dateParts.length!==3||dateParts[0].length!==4||dateParts[1].length!==2||dateParts[2].length!==2||!dateParts.every(part=>part.split("").every(char=>char>="0"&&char<="9")))throw err("รูปแบบวันที่ไม่ถูกต้อง",400);
  const utcMidnight=Date.parse(requestedDate+"T00:00:00.000Z");
  if(!Number.isFinite(utcMidnight)||new Date(utcMidnight).toISOString().slice(0,10)!==requestedDate)throw err("รูปแบบวันที่ไม่ถูกต้อง",400);
  if(requestedDate>todayDate)throw err("ไม่สามารถดูข้อมูลวันที่ในอนาคตได้",400);
  const dayStart=new Date(utcMidnight-7*60*60*1000).toISOString();
  const dayEnd=new Date(utcMidnight+24*60*60*1000-7*60*60*1000).toISOString();
  const [a,b,c,d,e,done,free,recent]=await Promise.all([
   env.DB.prepare("SELECT COUNT(*) n FROM bookings WHERE deleted_at IS NULL AND created_at>=? AND created_at<?").bind(dayStart,dayEnd).first(),
   env.DB.prepare("SELECT COUNT(*) n FROM queue_tickets WHERE status='WAITING'").first(),
   env.DB.prepare("SELECT COUNT(*) n FROM queue_tickets WHERE status='IN_PROGRESS'").first(),
   env.DB.prepare("SELECT COALESCE(SUM(amount_satang),0) n FROM payments WHERE status='PAID' AND paid_at>=? AND paid_at<?").bind(dayStart,dayEnd).first(),
   env.DB.prepare("SELECT COUNT(*) n FROM payments WHERE status='VERIFYING'").first(),
   env.DB.prepare("SELECT COUNT(*) n FROM queue_tickets WHERE status='COMPLETED' AND completed_at>=? AND completed_at<?").bind(dayStart,dayEnd).first(),
   env.DB.prepare("SELECT COUNT(*) n FROM bookings WHERE deleted_at IS NULL AND price_satang=0 AND created_at>=? AND created_at<?").bind(dayStart,dayEnd).first(),
   env.DB.prepare("SELECT q.ticket_no,q.status AS queue_status,c.display_name,b.service_name_snapshot FROM queue_tickets q JOIN bookings b ON b.id=q.booking_id JOIN customers c ON c.id=b.customer_id WHERE b.deleted_at IS NULL AND q.created_at>=? AND q.created_at<? ORDER BY q.created_at DESC LIMIT 8").bind(dayStart,dayEnd).all()
  ]);
  return j({todayDate,selectedDate:requestedDate,isToday:requestedDate===todayDate,todayBookings:Number(a?.n||0),waiting:Number(b?.n||0),inService:Number(c?.n||0),todayRevenue:Number(d?.n||0),verifyingPayments:Number(e?.n||0),completedToday:Number(done?.n||0),freeToday:Number(free?.n||0),recentQueue:recent.results||[]});
 }
 if(path==="/api/admin/queue"&&method==="GET"){
  const [q,s]=await Promise.all([
   env.DB.prepare("SELECT q.*,b.booking_no,b.price_satang,b.question,b.allow_live_reading,b.service_name_snapshot,c.display_name,c.tiktok_username,s.description AS service_description,s.duration_minutes AS service_duration_minutes FROM queue_tickets q JOIN bookings b ON b.id=q.booking_id JOIN customers c ON c.id=b.customer_id LEFT JOIN services s ON s.id=b.service_id ORDER BY CASE q.status WHEN 'IN_PROGRESS' THEN 0 WHEN 'CALLED' THEN 1 WHEN 'WAITING' THEN 2 ELSE 3 END,q.queue_sequence ASC LIMIT 300").all(),
   env.DB.prepare("SELECT id,title,status,queue_counter,max_queue FROM live_sessions ORDER BY starts_at DESC LIMIT 100").all()
  ]);return j({queue:q.results||[],sessions:s.results||[]});
 }
 if(path==="/api/admin/bookings"&&method==="GET"){
  const x=await env.DB.prepare("SELECT b.*,c.display_name,c.tiktok_username,q.ticket_no,q.status AS queue_status FROM bookings b JOIN customers c ON c.id=b.customer_id LEFT JOIN queue_tickets q ON q.booking_id=b.id WHERE b.deleted_at IS NULL ORDER BY b.created_at DESC LIMIT 500").all();return j({bookings:x.results||[]});
 }
 const bookingDelete=path.match(/^\/api\/admin\/bookings\/([^/]+)$/);
 if(bookingDelete&&method==="DELETE"){
  const booking=await env.DB.prepare("SELECT b.id,b.booking_no,b.status,p.id AS payment_id,p.status AS payment_status,q.id AS queue_id,q.status AS queue_status FROM bookings b LEFT JOIN payments p ON p.booking_id=b.id LEFT JOIN queue_tickets q ON q.booking_id=b.id WHERE b.id=? AND b.deleted_at IS NULL").bind(bookingDelete[1]).first();
  if(!booking)throw err("ไม่พบรายการจอง หรือรายการนี้ถูกลบไปแล้ว",404);
  if(booking.queue_status==="IN_PROGRESS")throw err("ไม่สามารถลบรายการที่กำลังให้บริการได้ กรุณาจบคิวก่อน",409);
  const stamp=now(),reason="รายการจองถูกลบโดยผู้ดูแล";
  const statements=[];
  if(booking.queue_id)statements.push(env.DB.prepare("UPDATE queue_tickets SET status='CANCELLED' WHERE id=? AND status IN('WAITING','CALLED')").bind(booking.queue_id));
  if(booking.payment_id)statements.push(env.DB.prepare("UPDATE payments SET status='REJECTED',rejection_reason=?,verified_at=? WHERE id=? AND status IN('PENDING','VERIFYING')").bind(reason,stamp,booking.payment_id));
  statements.push(env.DB.prepare("UPDATE bookings SET deleted_at=?,status=CASE WHEN status IN('PENDING_PAYMENT','VERIFYING','PAID') THEN 'CANCELLED' ELSE status END,payment_status=CASE WHEN payment_status IN('UNPAID','VERIFYING') THEN 'CANCELLED' ELSE payment_status END,cancelled_at=COALESCE(cancelled_at,?),updated_at=? WHERE id=? AND deleted_at IS NULL").bind(stamp,stamp,stamp,booking.id));
  await env.DB.batch(statements);
  await audit(env,actor.actor,"BOOKING_SOFT_DELETED","booking",booking.id,{bookingNo:booking.booking_no,previousStatus:booking.status,paymentStatus:booking.payment_status,queueStatus:booking.queue_status,financialRecordsPreserved:true});
  return j({success:true,deleted:true,bookingNo:booking.booking_no,message:"ซ่อนรายการจองแล้ว โดยเก็บประวัติการชำระเงินและสลิปไว้"});
 }
 const thumbnail=path.match(/^\/api\/admin\/services\/([^/]+)\/thumbnail$/);
 if(thumbnail&&method==="POST"){
  const service=await env.DB.prepare("SELECT id,thumbnail_object_key FROM services WHERE id=?").bind(thumbnail[1]).first();
  if(!service)throw err("ไม่พบบริการ",404);
  const form=await r.formData(),file=form.get("thumbnail");
  if(!file||typeof file.arrayBuffer!=="function")throw err("กรุณาเลือกรูปปกบริการ");
  if(file.size<1||file.size>5*1024*1024)throw err("รูปปกต้องมีขนาดไม่เกิน 5 MB");
  const allowed={"image/jpeg":"jpg","image/png":"png","image/webp":"webp"};
  const ext=allowed[file.type];if(!ext)throw err("รองรับเฉพาะ JPG, PNG และ WebP");
  const bytes=new Uint8Array(await file.arrayBuffer());
  const isJpeg=bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff;
  const isPng=bytes.length>=8&&bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71&&bytes[4]===13&&bytes[5]===10&&bytes[6]===26&&bytes[7]===10;
  const isWebp=bytes.length>=12&&String.fromCharCode(...bytes.slice(0,4))==="RIFF"&&String.fromCharCode(...bytes.slice(8,12))==="WEBP";
  if(!(isJpeg||isPng||isWebp))throw err("เนื้อหาไฟล์ไม่ใช่รูปภาพที่รองรับ");
  const key="public/services/"+service.id+"/"+id("cover")+"."+ext;
  await env.ASSETS.put(key,bytes,{httpMetadata:{contentType:file.type,cacheControl:"public, max-age=3600"},customMetadata:{serviceId:service.id,uploadedBy:actor.actor}});
  await env.DB.prepare("UPDATE services SET thumbnail_object_key=?,updated_at=? WHERE id=?").bind(key,now(),service.id).run();
  if(service.thumbnail_object_key&&service.thumbnail_object_key.startsWith("public/services/"+service.id+"/"))await env.ASSETS.delete(service.thumbnail_object_key).catch(()=>{});
  await audit(env,actor.actor,"SERVICE_THUMBNAIL_UPDATED","service",service.id,{contentType:file.type,size:file.size});
  return j({success:true,coverUrl:"/api/media/services/"+encodeURIComponent(service.id)});
 }
 if(path==="/api/admin/services"&&method==="GET"){const x=await env.DB.prepare("SELECT * FROM services WHERE deleted_at IS NULL ORDER BY created_at DESC").all();return j({services:(x.results||[]).map(s=>({...s,coverUrl:s.thumbnail_object_key?"/api/media/services/"+encodeURIComponent(s.id):null}))});}
 if(path==="/api/admin/services"&&method==="POST"){
  const x=await r.json();if(!String(x.name||"").trim())throw err("กรุณาระบุชื่อบริการ");
  const sid=id("svc");await env.DB.prepare("INSERT INTO services(id,name,description,price_satang,duration_minutes,is_free,is_active,created_at,updated_at,slug,questions_limit,is_featured) VALUES(?,?,?,?,?,?,?,?,?,?,?,0)")
   .bind(sid,String(x.name).trim().slice(0,120),String(x.description||""),Math.max(0,Math.round(Number(x.priceSatang)||0)),Math.max(1,Number(x.durationMinutes)||10),x.isFree?1:0,x.isActive===false?0:1,now(),now(),("service-"+sid.slice(-8)).toLowerCase(),1).run();
  await audit(env,actor.actor,"SERVICE_CREATED","service",sid);return j({success:true,id:sid},201);
 }
 const sm=path.match(/^\/api\/admin\/services\/([^/]+)$/);
 if(sm&&method==="PUT"){
  const x=await r.json();await env.DB.prepare("UPDATE services SET name=?,description=?,price_satang=?,duration_minutes=?,is_free=?,is_active=?,updated_at=? WHERE id=?")
  .bind(String(x.name||"").trim().slice(0,120),String(x.description||""),Math.max(0,Math.round(Number(x.priceSatang)||0)),Math.max(1,Number(x.durationMinutes)||10),x.isFree?1:0,x.isActive===false?0:1,now(),sm[1]).run();
  await audit(env,actor.actor,"SERVICE_UPDATED","service",sm[1]);return j({success:true});
 }
 if(sm&&method==="DELETE"){
  const service=await env.DB.prepare("SELECT id,name FROM services WHERE id=? AND deleted_at IS NULL").bind(sm[1]).first();
  if(!service)throw err("ไม่พบบริการ หรือรายการนี้ถูกลบไปแล้ว",404);
  await env.DB.prepare("UPDATE services SET is_active=0,deleted_at=?,updated_at=? WHERE id=? AND deleted_at IS NULL").bind(now(),now(),sm[1]).run();
  await audit(env,actor.actor,"SERVICE_SOFT_DELETED","service",sm[1],{name:service.name,bookingHistoryPreserved:true});
  return j({success:true,message:"ซ่อนบริการแล้ว โดยเก็บประวัติการจองเดิมไว้"});
 }
 if(path==="/api/admin/sessions"&&method==="GET"){const x=await env.DB.prepare("SELECT *,(SELECT COUNT(*) FROM queue_tickets q WHERE q.live_session_id=live_sessions.id) AS booked_count FROM live_sessions WHERE deleted_at IS NULL ORDER BY starts_at DESC LIMIT 200").all();return j({sessions:x.results||[]});}
 if(path==="/api/admin/sessions"&&method==="POST"){
  const x=await r.json();if(!String(x.title||"").trim()||!x.startsAt)throw err("กรุณาระบุชื่อรอบและเวลาเริ่ม");
  const sid=id("live");await env.DB.prepare("INSERT INTO live_sessions(id,title,tiktok_handle,live_url,starts_at,max_queue,status,created_at,updated_at,booking_open) VALUES(?,?,?,?,?,?,'OPEN',?,?,1)")
  .bind(sid,String(x.title).slice(0,120),String(x.tiktokHandle||""),String(x.liveUrl||""),x.startsAt,x.maxQueue?Number(x.maxQueue):null,now(),now()).run();
  await audit(env,actor.actor,"SESSION_CREATED","live_session",sid);return j({success:true,id:sid},201);
 }
 const lm=path.match(/^\/api\/admin\/sessions\/([^/]+)$/);
 if(lm&&method==="PATCH"){const x=await r.json();await env.DB.prepare("UPDATE live_sessions SET booking_open=?,updated_at=? WHERE id=? AND deleted_at IS NULL").bind(x.bookingOpen?1:0,now(),lm[1]).run();await audit(env,actor.actor,"SESSION_BOOKING_TOGGLE","live_session",lm[1],{bookingOpen:!!x.bookingOpen});return j({success:true});}
 if(lm&&method==="DELETE"){
  const session=await env.DB.prepare("SELECT id,title FROM live_sessions WHERE id=? AND deleted_at IS NULL").bind(lm[1]).first();
  if(!session)throw err("ไม่พบรอบให้บริการ หรือรอบนี้ถูกลบไปแล้ว",404);
  const active=await env.DB.prepare("SELECT COUNT(*) AS n FROM queue_tickets WHERE live_session_id=? AND status IN('WAITING','CALLED','IN_PROGRESS','SKIPPED')").bind(lm[1]).first();
  if(Number(active?.n||0)>0)throw err("ยังมีคิวที่รอเรียก กำลังให้บริการ หรือพักคิวอยู่ กรุณาจัดการคิวเหล่านี้ให้เสร็จก่อนลบรอบ",409);
  const verifying=await env.DB.prepare("SELECT COUNT(*) AS n FROM bookings b LEFT JOIN payments p ON p.booking_id=b.id WHERE b.live_session_id=? AND (b.status='VERIFYING' OR p.status='VERIFYING')").bind(lm[1]).first();
  if(Number(verifying?.n||0)>0)throw err("มีรายการที่กำลังตรวจสอบการชำระเงิน กรุณารอผลก่อนลบรอบ",409);
  const stamp=now(),reason="รอบให้บริการถูกลบโดยผู้ดูแล";
  await env.DB.batch([
   env.DB.prepare("UPDATE payments SET status='REJECTED',rejection_reason=?,verified_at=? WHERE status='PENDING' AND booking_id IN (SELECT id FROM bookings WHERE live_session_id=? AND status='PENDING_PAYMENT')").bind(reason,stamp,lm[1]),
   env.DB.prepare("UPDATE bookings SET status='EXPIRED',payment_status='CANCELLED',cancelled_at=COALESCE(cancelled_at,?),updated_at=? WHERE live_session_id=? AND status='PENDING_PAYMENT'").bind(stamp,stamp,lm[1]),
   env.DB.prepare("UPDATE live_sessions SET deleted_at=?,booking_open=0,status='CLOSED',updated_at=? WHERE id=? AND deleted_at IS NULL").bind(stamp,stamp,lm[1])
  ]);
  await audit(env,actor.actor,"SESSION_SOFT_DELETED","live_session",lm[1],{title:session.title,pendingBookingsExpired:true,completedHistoryPreserved:true});
  return j({success:true,message:"ซ่อนรอบให้บริการแล้ว ประวัติคิวที่เสร็จสิ้นยังคงอยู่"});
 }
 const paymentDelete=path.match(/^\/api\/admin\/payments\/([^/]+)$/);
 if(paymentDelete&&method==="DELETE"){
  const payment=await env.DB.prepare("SELECT p.id,p.status,p.provider_reference,b.booking_no FROM payments p JOIN bookings b ON b.id=p.booking_id WHERE p.id=? AND p.deleted_at IS NULL").bind(paymentDelete[1]).first();
  if(!payment)throw err("ไม่พบรายการชำระเงิน หรือรายการนี้ถูกซ่อนแล้ว",404);
  if(payment.status==="VERIFYING")throw err("รายการนี้กำลังตรวจสอบสลิป กรุณารอผลตรวจสอบก่อนซ่อนรายการ",409);
  const stamp=now();
  await env.DB.prepare("UPDATE payments SET deleted_at=? WHERE id=? AND deleted_at IS NULL").bind(stamp,payment.id).run();
  await audit(env,actor.actor,"PAYMENT_SOFT_DELETED","payment",payment.id,{bookingNo:payment.booking_no,paymentStatus:payment.status,providerReference:payment.provider_reference,financialEvidencePreserved:true,refundIssued:false});
  return j({success:true,message:"ซ่อนรายการชำระเงินแล้ว โดยเก็บสลิปและหลักฐานทางการเงินไว้"});
 }
 if(path==="/api/admin/payments"&&method==="GET"){
  const x=await env.DB.prepare("SELECT p.*,b.booking_no,c.display_name FROM payments p JOIN bookings b ON b.id=p.booking_id JOIN customers c ON c.id=b.customer_id WHERE p.deleted_at IS NULL ORDER BY p.created_at DESC LIMIT 500").all();return j({payments:x.results||[]});
 }
 const pm=path.match(/^\/api\/admin\/payments\/([^/]+)\/(approve|reject|slip)$/);
 if(pm&&method==="GET"&&pm[2]==="slip"){
  const p=await env.DB.prepare("SELECT slip_object_key FROM payments WHERE id=?").bind(pm[1]).first();if(!p?.slip_object_key)throw err("ไม่พบไฟล์สลิป",404);
  const o=await env.ASSETS.get(p.slip_object_key);if(!o)throw err("ไม่พบไฟล์ใน R2",404);
  return new Response(o.body,{headers:{"content-type":o.httpMetadata?.contentType||"application/octet-stream","cache-control":"private, no-store","content-disposition":"inline","x-content-type-options":"nosniff"}});
 }
 if(pm&&method==="POST"){
  const initial=await env.DB.prepare("SELECT b.id AS bid FROM payments p JOIN bookings b ON b.id=p.booking_id WHERE p.id=?").bind(pm[1]).first();if(!initial)throw err("ไม่พบรายการชำระเงิน",404);
  await expirePendingBookings(env,initial.bid);
  const p=await env.DB.prepare("SELECT p.*,b.id AS bid,b.live_session_id,b.public_token,b.booking_no,b.status AS booking_status FROM payments p JOIN bookings b ON b.id=p.booking_id WHERE p.id=?").bind(pm[1]).first();
  if(p.booking_status==="EXPIRED")throw err("หมดเวลาชำระเงินแล้ว รายการจองถูกยกเลิก",409);
  if(pm[2]==="approve"){
   if(p.status==="PAID")return j({success:true});if(p.status!=="VERIFYING")throw err("รายการนี้ไม่ได้อยู่ในสถานะรอตรวจสอบ",409);
   const stamp=now();const pu=await env.DB.prepare("UPDATE payments SET status='PAID',verified_at=?,paid_at=?,rejection_reason=NULL WHERE id=? AND status='VERIFYING' AND (expires_at IS NULL OR julianday(expires_at)>julianday(?))").bind(stamp,stamp,p.id,stamp).run();
   if(!Number(pu.meta?.changes||0)){await expirePendingBookings(env,p.bid);throw err("หมดเวลาชำระเงินแล้ว รายการจองถูกยกเลิก",409);}
   await env.DB.prepare("UPDATE bookings SET status='PAID',payment_status='PAID',paid_at=?,updated_at=? WHERE id=? AND status='VERIFYING'").bind(stamp,stamp,p.bid).run();
   const q=await ticket(env,{id:p.bid,live_session_id:p.live_session_id,public_token:p.public_token});await audit(env,actor.actor,"PAYMENT_MANUAL_APPROVE","payment",p.id,{bookingNo:p.booking_no});return j({success:true,ticketNo:q.ticket_no});
  }
  if(p.status==="PAID")throw err("รายการนี้ชำระเงินแล้ว",409);
  const x=await r.json();await env.DB.prepare("UPDATE payments SET status='REJECTED',rejection_reason=?,verified_at=? WHERE id=?").bind(String(x.reason||"ไม่ผ่านการตรวจสอบ").slice(0,255),now(),p.id).run();
  await env.DB.prepare("UPDATE bookings SET status='PENDING_PAYMENT',payment_status='REJECTED',updated_at=? WHERE id=?").bind(now(),p.bid).run();
  await audit(env,actor.actor,"PAYMENT_MANUAL_REJECT","payment",p.id,{reason:x.reason||""});return j({success:true});
 }
 if(path==="/api/admin/customers"&&method==="GET"){
  const x=await env.DB.prepare("SELECT c.id,c.display_name,c.tiktok_username,c.phone,c.created_at,COUNT(DISTINCT b.id) booking_count,COALESCE(SUM(CASE WHEN p.status='PAID' THEN p.amount_satang ELSE 0 END),0) total_spend FROM customers c LEFT JOIN bookings b ON b.customer_id=c.id LEFT JOIN payments p ON p.booking_id=b.id WHERE c.deleted_at IS NULL GROUP BY c.id ORDER BY c.created_at DESC LIMIT 500").all();return j({customers:x.results||[]});
 }
 const customerDeleteId=path.startsWith("/api/admin/customers/")?path.slice("/api/admin/customers/".length):"";
 if(customerDeleteId&&method==="DELETE"){
  const customer=await env.DB.prepare("SELECT id,display_name FROM customers WHERE id=? AND deleted_at IS NULL").bind(customerDeleteId).first();
  if(!customer)throw err("ไม่พบลูกค้า หรือรายการนี้ถูกลบไปแล้ว",404);
  const count=await env.DB.prepare("SELECT COUNT(*) AS n FROM bookings WHERE customer_id=?").bind(customer.id).first();
  await env.DB.prepare("UPDATE customers SET deleted_at=?,updated_at=? WHERE id=? AND deleted_at IS NULL").bind(now(),now(),customer.id).run();
  await audit(env,actor.actor,"CUSTOMER_SOFT_DELETED","customer",customer.id,{displayName:customer.display_name,bookingHistoryCount:Number(count?.n||0),bookingHistoryPreserved:true});
  return j({success:true,message:"ซ่อนข้อมูลลูกค้าแล้ว โดยเก็บประวัติการจองและการชำระเงินเดิมไว้"});
 }
 const qm=path.match(/^\/api\/admin\/queue\/([^/]+)\/(call|start|complete|skip)$/);
 if(qm&&method==="POST"){
  const [,qid,action]=qm,q=await env.DB.prepare("SELECT * FROM queue_tickets WHERE id=?").bind(qid).first();if(!q)throw err("ไม่พบคิว",404);
  if(action==="call"){
   const active=await env.DB.prepare("SELECT id FROM queue_tickets WHERE live_session_id=? AND status IN('CALLED','IN_PROGRESS') LIMIT 1").bind(q.live_session_id).first();if(active&&active.id!==qid)throw err("มีคิวที่กำลังเรียกหรือให้บริการอยู่แล้ว",409);
   await env.DB.prepare("UPDATE queue_tickets SET status='CALLED',called_at=?,last_called_at=?,call_count=call_count+1 WHERE id=? AND status IN('WAITING','SKIPPED')").bind(now(),now(),qid).run();
  } else if(action==="start"){
   const active=await env.DB.prepare("SELECT id FROM queue_tickets WHERE live_session_id=? AND status='IN_PROGRESS' LIMIT 1").bind(q.live_session_id).first();if(active&&active.id!==qid)throw err("มีคิวที่กำลังให้บริการอยู่แล้ว",409);
   const x=await env.DB.prepare("UPDATE queue_tickets SET status='IN_PROGRESS',started_at=? WHERE id=? AND status='CALLED'").bind(now(),qid).run();if(!x.meta?.changes)throw err("กรุณาเรียกคิวก่อนเริ่มบริการ",409);
  } else if(action==="complete"){
   const next=await env.DB.prepare("SELECT id FROM queue_tickets WHERE live_session_id=? AND status='WAITING' ORDER BY queue_sequence LIMIT 1").bind(q.live_session_id).first();
   const stmts=[env.DB.prepare("UPDATE queue_tickets SET status='COMPLETED',completed_at=? WHERE id=? AND status='IN_PROGRESS'").bind(now(),qid),env.DB.prepare("UPDATE bookings SET status='COMPLETED',completed_at=?,updated_at=? WHERE id=?").bind(now(),now(),q.booking_id)];
   if(next)stmts.push(env.DB.prepare("UPDATE queue_tickets SET status='CALLED',called_at=?,last_called_at=?,call_count=call_count+1 WHERE id=? AND status='WAITING' AND NOT EXISTS(SELECT 1 FROM queue_tickets WHERE live_session_id=? AND status IN('CALLED','IN_PROGRESS'))").bind(now(),now(),next.id,q.live_session_id));
   const rs=await env.DB.batch(stmts);if(!rs[0]?.meta?.changes)throw err("คิวนี้ไม่ได้อยู่ในสถานะกำลังให้บริการ",409);
  } else {
   const cfg=await readSettings(env),rule=cfg.skip_queue_rule||"end";
   if(rule==="cancel"){
    const update=await env.DB.prepare("UPDATE queue_tickets SET status='CANCELLED' WHERE id=? AND status IN('WAITING','CALLED')").bind(qid).run();
    if(!update.meta?.changes)throw err("ไม่สามารถยกเลิกคิวนี้ได้",409);
    await env.DB.prepare("UPDATE bookings SET status='CANCELLED',updated_at=? WHERE id=?").bind(now(),q.booking_id).run();
   }else if(rule==="end"){
    const tail=await env.DB.prepare("SELECT COALESCE(MAX(queue_sequence),0)+1 AS next_sequence FROM queue_tickets WHERE live_session_id=?").bind(q.live_session_id).first();
    const nextSequence=Number(tail?.next_sequence||1);
    await env.DB.prepare("UPDATE live_sessions SET queue_counter=MAX(queue_counter,?),updated_at=? WHERE id=?").bind(nextSequence,now(),q.live_session_id).run();
    const update=await env.DB.prepare("UPDATE queue_tickets SET status='WAITING',queue_sequence=? WHERE id=? AND status IN('WAITING','CALLED')").bind(nextSequence,qid).run();
    if(!update.meta?.changes)throw err("ไม่สามารถย้ายคิวไปท้ายแถวได้",409);
   }else{
    const update=await env.DB.prepare("UPDATE queue_tickets SET status='SKIPPED' WHERE id=? AND status IN('WAITING','CALLED')").bind(qid).run();
    if(!update.meta?.changes)throw err("ไม่สามารถพักคิวนี้ได้",409);
   }
  }
  await env.DB.prepare("INSERT INTO queue_events(id,queue_ticket_id,event_type,actor,metadata_json,created_at) VALUES(?,?,?,?,?,?)").bind(id("qevt"),qid,action.toUpperCase(),actor.actor,JSON.stringify({previousStatus:q.status}),now()).run();
  await audit(env,actor.actor,"QUEUE_"+action.toUpperCase(),"queue_ticket",qid);return j({success:true});
 }
 throw err("ไม่พบ API หลังบ้าน",404);
}
async function publicRoute(r,env,url,path,method){
 const mediaSetting=path.match(/^\/api\/media\/settings\/(logo|favicon|banner)$/);
 if(mediaSetting&&method==="GET"){
  const row=await env.DB.prepare("SELECT setting_value FROM app_settings WHERE setting_key=?").bind(mediaSetting[1]+"_object_key").first();
  if(!row?.setting_value)return t("Not Found",404);
  const obj=await env.ASSETS.get(row.setting_value);if(!obj)return t("Not Found",404);
  return new Response(obj.body,{headers:{"content-type":obj.httpMetadata?.contentType||"application/octet-stream","cache-control":"public, max-age=3600","x-content-type-options":"nosniff","content-disposition":"inline"}});
 }
 if(path==="/api/storefront-config"&&method==="GET"){
  const v=await readSettings(env);
  return j({storeName:v.store_name,description:v.store_description,phone:v.contact_phone,email:v.contact_email,tiktokUsername:v.tiktok_username,tiktokUrl:v.tiktok_url,lineUrl:v.line_oa_url,logoUrl:v.store_logo_object_key?"/api/media/settings/logo":null,faviconUrl:v.favicon_object_key?"/api/media/settings/favicon":null,bannerUrl:v.banner_object_key?"/api/media/settings/banner":null,primaryColor:v.primary_color,secondaryColor:v.secondary_color,font:v.website_font,cardStyle:v.service_card_style,showBanner:v.show_banner==="1",darkMode:v.dark_mode_enabled==="1",showHero:v.show_hero_section==="1",showSessions:v.show_sessions_section==="1",showHow:v.show_how_section==="1"});
 }
 if(path==="/api/health"&&method==="GET")return j({ok:true,service:"q-online",timestamp:now(),database:!!env.DB,storage:!!env.ASSETS});
 const media=path.match(/^\/api\/media\/services\/([^/]+)$/);
 if(media&&method==="GET"){
  const row=await env.DB.prepare("SELECT thumbnail_object_key FROM services WHERE id=?").bind(media[1]).first();
  if(!row?.thumbnail_object_key)throw err("ไม่พบรูปปกบริการ",404);
  const object=await env.ASSETS.get(row.thumbnail_object_key);
  if(!object)throw err("ไม่พบไฟล์รูปปก",404);
  return new Response(object.body,{headers:{"content-type":object.httpMetadata?.contentType||"application/octet-stream","cache-control":"public, max-age=3600","x-content-type-options":"nosniff","content-disposition":"inline"}});
 }
 if(path==="/api/services"&&method==="GET"){
  const x=await env.DB.prepare("SELECT s.id,s.name,s.slug,s.description,s.price_satang,s.duration_minutes,s.is_free,s.is_featured,s.thumbnail_object_key,c.name AS category_name FROM services s LEFT JOIN service_categories c ON c.id=s.category_id WHERE s.is_active=1 AND s.deleted_at IS NULL ORDER BY s.is_featured DESC,s.created_at DESC").all();return j({services:(x.results||[]).map(s=>({...s,coverUrl:s.thumbnail_object_key?"/api/media/services/"+encodeURIComponent(s.id):null}))});
 }
 if(path==="/api/sessions"&&method==="GET"){
  const x=await env.DB.prepare("SELECT s.id,s.title,s.live_url,s.starts_at,s.booking_closes_at,s.max_queue,s.status,s.queue_counter,s.booking_open,(SELECT COUNT(*) FROM queue_tickets q WHERE q.live_session_id=s.id AND q.status<>'CANCELLED') booked_count FROM live_sessions s WHERE s.booking_open=1 AND s.deleted_at IS NULL AND s.status IN('OPEN','LIVE') AND (s.booking_closes_at IS NULL OR s.booking_closes_at>?) ORDER BY s.starts_at LIMIT 30").bind(now()).all();return j({sessions:x.results||[]});
 }
 if(path==="/api/bookings"&&method==="POST")return j(await createBooking(r,env),201);
 const qr=path.match(/^\/api\/payments\/([^/]+)\/qr$/);if(qr&&method==="POST"){const x=await r.json();return j(await makeQr(env,qr[1],String(x.token||"")));}
 const sl=path.match(/^\/api\/payments\/([^/]+)\/slip$/);if(sl&&method==="POST")return j(await verifySlip(r,env,sl[1]));
 const tr=path.match(/^\/api\/queue\/([^/]+)$/);if(tr&&method==="GET"){
  const token=url.searchParams.get("token")||"",first=await env.DB.prepare("SELECT id FROM bookings WHERE booking_no=? AND public_token=?").bind(tr[1],token).first();if(!first)throw err("ไม่พบรหัสจองในระบบ",404);
  await expirePendingBookings(env,first.id);
  const b=await env.DB.prepare("SELECT id,booking_no,service_name_snapshot,status,live_session_id,public_token FROM bookings WHERE id=?").bind(first.id).first();
  const p=await env.DB.prepare("SELECT status,amount_satang,expires_at,qr_expires_at,qr_image_object_key,created_at,rejection_reason FROM payments WHERE booking_id=?").bind(b.id).first();
  const q=await env.DB.prepare("SELECT ticket_no,status,queue_sequence,called_at,started_at,completed_at FROM queue_tickets WHERE booking_id=?").bind(b.id).first();
  const queueConfig=await readSettings(env);
  const duration=Math.max(1,Number(queueConfig.avg_minutes_per_queue)||10);
  let ahead=0;
  if(q){
   const a=await env.DB.prepare("SELECT COUNT(*) n FROM queue_tickets WHERE live_session_id=? AND status IN('WAITING','CALLED','IN_PROGRESS') AND queue_sequence<?").bind(b.live_session_id,q.queue_sequence).first();
   ahead=Number(a?.n||0);
  }
  const awaitingPayment=Boolean(p&&["PENDING_PAYMENT","VERIFYING"].includes(b.status)&&p.status!=="PAID");
  const canPay=Boolean(awaitingPayment&&p.status!=="VERIFYING");
  const paymentDisplay=p?.status==="DUPLICATE"?"พบสลิปซ้ำ — กรุณาอัปโหลดสลิปใหม่":p?.status==="REJECTED"?"สลิปไม่ผ่านการตรวจสอบ — กรุณาตรวจสอบและส่งใหม่":p?.status==="FAILED"?"ระบบตรวจสอบไม่สำเร็จ — กรุณาลองส่งสลิปอีกครั้ง":null;
  const paymentNotice=["DUPLICATE","REJECTED","FAILED"].includes(p?.status)?(p?.rejection_reason||paymentDisplay):null;
  const paymentExpiresAt=p?.expires_at||deadlineFromCreatedAt(p?.created_at);
  return j({bookingNo:b.booking_no,serviceName:b.service_name_snapshot,displayStatus:paymentDisplay||(p?.status==="VERIFYING"?"กำลังตรวจสอบการชำระเงิน":bookingDisplayStatus(b,q)),paymentStatus:p?.status||null,paymentNotice,statusKind:b.status==="EXPIRED"?"expired":awaitingPayment?"payment":q?.status==="COMPLETED"?"completed":"queue",awaitingPayment,canPay,amountSatang:p?.amount_satang||0,paymentExpiresAt:awaitingPayment?paymentExpiresAt:null,ticketNo:q?.ticket_no||null,queueStatus:q?.status||null,peopleAhead:ahead,estimatedMinutes:ahead*duration,calledAt:q?.called_at||null,startedAt:q?.started_at||null,completedAt:q?.completed_at||null});
 }
 return null;
}
export default {async scheduled(event,env,ctx){ctx.waitUntil(expirePendingBookings(env).catch(e=>console.error("payment expiry cron",e)));},async fetch(r,env){
 const u=new URL(r.url),p=u.pathname,m=r.method;
 try{
  if(m==="OPTIONS")return new Response(null,{status:204,headers:{"Access-Control-Allow-Methods":"GET,POST,PUT,PATCH,OPTIONS","Access-Control-Allow-Headers":"Content-Type","Access-Control-Max-Age":"86400"}});
  if(!env.DB||!env.ASSETS)return j({error:"Worker bindings DB และ ASSETS ยังไม่พร้อม"},503);
  if(p.startsWith("/api/admin/"))return await adminRoute(r,env,u,p,m);
  if(p.startsWith("/api/")){const x=await publicRoute(r,env,u,p,m);return x||j({error:"ไม่พบ API"},404);}
  if(p==="/"||p==="/dashboard"||p==="/dashboard/"||p==="/services"||p==="/booking"||p==="/live"||p==="/reviews"||p==="/help"||p==="/contact"||p==="/terms"||p==="/privacy"||p.startsWith("/queue/")||p.startsWith("/assets/"))return await staticFile(env,p);
  return t("Not Found",404);
 }catch(e){console.error("q-online",e);return j({error:e.message||"เกิดข้อผิดพลาดภายในระบบ"},e.status||500);}
}};