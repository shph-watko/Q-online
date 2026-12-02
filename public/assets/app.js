(function(){
  const $ = (s,root=document)=>root.querySelector(s);
  const app=$('#app');
  const money=n=>new Intl.NumberFormat('th-TH',{style:'currency',currency:'THB',maximumFractionDigits:2}).format((Number(n)||0)/100);
  const formatDurationMinutes=value=>{
    const minutes=Math.max(0,Math.round(Number(value)||0));
    if(!minutes)return 'ไม่ระบุ';
    const days=Math.floor(minutes/1440),hours=Math.floor((minutes%1440)/60),remaining=minutes%60;
    const parts=[];
    if(days)parts.push(days+' วัน');
    if(hours)parts.push(hours+' ชั่วโมง');
    if(remaining)parts.push(remaining+' นาที');
    return parts.join(' ');
  };
  const fmtDate=s=>s?new Date(s).toLocaleString('th-TH',{dateStyle:'medium',timeStyle:'short'}):'-';
  const icon=(name)=>{const p={grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',calendar:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',list:'<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 5.5v12M8 7h8M8 11h7"/>',wallet:'<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 9h18M16 14h2"/>',users:'<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1a1.7 1.7 0 0 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.3a1.7 1.7 0 0 1-3.4 0v-.15A1.7 1.7 0 0 0 8 17.5l-.1.1a1.7 1.7 0 0 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9h-.3a1.7 1.7 0 0 1 0-3.4h.15A1.7 1.7 0 0 0 5.5 6l-.1-.1a1.7 1.7 0 0 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2v-.3a1.7 1.7 0 0 1 3.4 0v.15A1.7 1.7 0 0 0 17 3.5l.1-.1a1.7 1.7 0 0 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.3a1.7 1.7 0 0 1 0 3.4h-.15a1.7 1.7 0 0 0-1.35 2.8z"/>',chart:'<path d="M3 3v18h18"/><path d="m7 14 4-4 4 3 6-7"/>',credit:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h3"/>',image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',shield:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',close:'<path d="m18 6-12 12M6 6l12 12"/>',check:'<path d="m5 12 4 4L19 6"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',plus:'<path d="M12 5v14M5 12h14"/>',logout:'<path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/>',spark:'<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/>',eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',refresh:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.6 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.4-3"/>'};return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+(p[name]||p.spark)+'</svg>';};
  function toast(msg,type='success'){const el=document.createElement('div');el.className='toast '+type;el.innerHTML=(type==='error'?icon('close'):icon('check'))+'<span>'+esc(msg)+'</span>';$('#toast-wrap').append(el);setTimeout(()=>el.remove(),3800)}
  function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  async function api(path,opts={}){const res=await fetch(path,{...opts,headers:{...(opts.body instanceof FormData?{}:{'Content-Type':'application/json'}),...(opts.headers||{})},credentials:'same-origin'});let data={};try{data=await res.json()}catch{}if(!res.ok)throw new Error(data.error||data.message||'เกิดข้อผิดพลาดจากระบบ');return data}
  function openModal(title,body,footer='',wide=false){$('#modal-root').innerHTML='<div class="modal-backdrop" role="presentation"><section class="modal '+(wide?'wide':'')+'" role="dialog" aria-modal="true"><div class="modal-head"><h2>'+esc(title)+'</h2><button class="close-btn" data-close>'+icon('close')+'</button></div><div class="modal-body">'+body+'</div>'+(footer?'<div class="modal-foot">'+footer+'</div>':'')+'</section></div>';$('#modal-root').querySelector('[data-close]').onclick=closeModal;$('#modal-root').querySelector('.modal-backdrop').addEventListener('click',e=>{if(e.target.classList.contains('modal-backdrop'))closeModal()});document.onkeydown=e=>{if(e.key==='Escape')closeModal()}}
  function closeModal(){if(window.__qOnlineCountdown)clearInterval(window.__qOnlineCountdown);if(window.__qOnlineTrackRefresh)clearInterval(window.__qOnlineTrackRefresh);window.__qOnlineCountdown=null;window.__qOnlineTrackRefresh=null;$('#modal-root').innerHTML='';document.onkeydown=null}
  async function loadPublic(){const [s,live,store]=await Promise.all([api('/api/services'),api('/api/sessions'),api('/api/storefront-config').catch(()=>({}))]);return {services:s.services||[],sessions:live.sessions||[],store}}
  function publicShell(){app.innerHTML='<header class="topbar"><div class="container nav"><a class="brand" href="/"><span class="brand-mark">'+icon('spark')+'</span><span>Q-Online</span></a><nav class="navlinks"><a href="/">หน้าแรก</a><a href="#services">จุดจองคิวดูดวงกับน้องหมอคิม</a><a href="#live">รอบให้บริการ</a><a href="#how">วิธีจอง</a><a href="#contact">ช่องทางติดต่อ</a></nav><div class="nav-actions"><button class="btn btn-soft" id="track-top">'+icon('search')+' ติดตามคิว</button><button class="btn btn-primary" id="book-top">จองบริการ</button><button class="mobile-menu" id="mobile-menu">'+icon('menu')+'</button></div></div></header><main><section class="hero"><div class="container hero-grid"><div><span class="eyebrow">'+icon('spark')+' จองคิวดูดวงกับน้องหมอคิม</span><h1>ดูดวงได้ทั้งผ่านไลฟ์ Tiktok Live<br>และหลังไมค์</h1><p>เลือกบริการที่ต้องการ จองรอบที่สะดวก ชำระเงินอย่างปลอดภัย และติดตามสถานะคิวได้ตลอดเวลาในที่เดียว</p><div class="hero-actions"><button class="btn btn-primary" id="hero-book">Click เพื่อจองคิว '+icon('arrow')+'</button><button class="btn btn-soft" id="hero-track">ติดตามคิว</button></div></div><div class="hero-art"><div class="art-card"><div class="circle">'+icon('calendar')+'</div><strong style="font-size:19px">การจองของคุณ</strong><div class="art-line" style="margin-top:18px"></div><div class="art-line"></div><div class="art-line"></div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:19px"><span class="tag">ยืนยันแล้ว</span><span class="tiny muted">Q-Online</span></div></div></div></div></section><section class="section" id="live"><div class="container"><div class="section-head"><div><h2>บริการที่เปิดรับ</h2><p>ตรวจสอบบริการที่เลือกให้ดีก่อนจองน้า</p></div></div><div id="live-list" class="info-grid"><div class="empty">กำลังโหลดรอบบริการ...</div></div></div></section><section class="section" id="services" style="background:#FFFEFA"><div class="container"><div class="section-head"><div><h2>จุดจองคิวดูดวงกับน้องหมอคิม</h2><p>เลือกบริการที่เหมาะกับความต้องการของคุณ</p></div><a href="#services" class="muted tiny">ดูจุดจองคิวดูดวงกับน้องหมอคิม</a></div><div id="service-list" class="service-grid"><div class="empty">กำลังโหลดบริการ...</div></div></div></section><section class="section" id="how"><div class="container"><div class="section-head"><div><h2>ใช้งานง่ายใน 4 ขั้นตอน</h2><p>ตั้งแต่เลือกบริการจนถึงรับบริการจริง</p></div></div><div class="info-grid"><div class="info-card"><div class="info-icon">'+icon('book')+'</div><h3>เลือกบริการ</h3><p>เลือกบริการและรอบเวลาที่เปิดรับจอง</p></div><div class="info-card"><div class="info-icon">'+icon('credit')+'</div><h3>ชำระเงิน</h3><p>สแกน QR Code และส่งหลักฐานการชำระ</p></div><div class="info-card"><div class="info-icon">'+icon('list')+'</div><h3>ติดตามคิว</h3><p>ตรวจสอบลำดับคิวและรอรับบริการ</p></div></div></div></section><section class="section"><div class="container"><div class="live-panel"><div><h3>มีเลขที่จองอยู่แล้ว?</h3><p>กรอกเลขที่จองเพื่อดูสถานะและติดตามคิวของคุณ</p></div><button class="btn btn-primary" id="track-main">ติดตามคิว '+icon('arrow')+'</button></div></div></section></main><footer class="footer" id="contact"><div class="container footer-grid"><div><strong>Q-Online</strong><div class="tiny">ระบบจองบริการและจัดการคิวออนไลน์</div></div><div class="tiny">สงวนสิทธิ์ตามเงื่อนไขการให้บริการ · <a href="/terms">เงื่อนไข</a> · <a href="/privacy">ความเป็นส่วนตัว</a></div><a class="tiny" href="/dashboard">สำหรับผู้ดูแลระบบ</a></div></footer>';
    ['track-top','hero-track','track-main'].forEach(id=>$('#'+id).onclick=()=>trackModal());['book-top','hero-book'].forEach(id=>$('#'+id).onclick=()=>document.querySelector('#services').scrollIntoView({behavior:'smooth'}));
    loadPublic().then(({services,sessions,store})=>{window.__services=services;renderServices(services);renderSessions(sessions);applyStoreConfig(store)}).catch(e=>toast(e.message,'error'));
  }
  function applyStoreConfig(cfg){
    if(!cfg)return;
    const root=document.documentElement;
    if(/^#[0-9a-f]{6}$/i.test(cfg.primaryColor||''))root.style.setProperty('--yellow',cfg.primaryColor);
    if(/^#[0-9a-f]{6}$/i.test(cfg.secondaryColor||''))root.style.setProperty('--blue',cfg.secondaryColor);
    const fonts={'ibm-plex-sans-thai':"'IBM Plex Sans Thai','Inter',sans-serif",'inter':"'Inter','IBM Plex Sans Thai',sans-serif",'prompt':"'Prompt','IBM Plex Sans Thai',sans-serif"};
    if(fonts[cfg.font])document.body.style.fontFamily=fonts[cfg.font];
    if(cfg.storeName){
      document.title=cfg.storeName+' | Q-Online';
      const brand=document.querySelector('.brand span:last-child');if(brand)brand.textContent=cfg.storeName;
      const foot=document.querySelector('.footer-grid strong');if(foot)foot.textContent=cfg.storeName;
    }
    if(cfg.description){const heroText=document.querySelector('.hero .hero-grid > div > p');if(heroText)heroText.textContent=cfg.description}
    if(cfg.logoUrl){const mark=document.querySelector('.brand-mark');if(mark)mark.innerHTML='<img src="'+esc(cfg.logoUrl)+'" alt="" style="width:100%;height:100%;object-fit:contain;border-radius:inherit">'}
    if(cfg.faviconUrl){let link=document.querySelector('link[rel="icon"]');if(!link){link=document.createElement('link');link.rel='icon';document.head.appendChild(link)}link.href=cfg.faviconUrl}
    if(!cfg.showHero){const node=document.querySelector('.hero');if(node)node.hidden=true}
    if(!cfg.showSessions){const node=document.querySelector('#live');if(node)node.hidden=true}
    if(!cfg.showHow){const node=document.querySelector('#how');if(node)node.hidden=true}
    if(cfg.showBanner&&cfg.bannerUrl){const hero=document.querySelector('.hero');if(hero&&!document.querySelector('.store-banner'))hero.insertAdjacentHTML('afterend','<div class="store-banner"><img src="'+esc(cfg.bannerUrl)+'" alt="" loading="lazy"></div>')}
    document.body.classList.toggle('site-dark',!!cfg.darkMode);
    document.body.classList.toggle('cards-compact',cfg.cardStyle==='compact');
    document.body.classList.toggle('cards-image-first',cfg.cardStyle==='image-first');
    const footer=document.querySelector('.footer-grid');
    if(footer){
      let contacts=footer.querySelector('.store-contact');
      if(!contacts){contacts=document.createElement('div');contacts.className='store-contact';footer.appendChild(contacts)}
      const links=[];
      if(cfg.phone)links.push('<a href="tel:'+esc(cfg.phone)+'">'+esc(cfg.phone)+'</a>');
      if(cfg.email)links.push('<a href="mailto:'+esc(cfg.email)+'">'+esc(cfg.email)+'</a>');
      if(cfg.tiktokUrl&&/^https?:\/\//i.test(cfg.tiktokUrl))links.push('<a href="'+esc(cfg.tiktokUrl)+'" target="_blank" rel="noopener">TikTok</a>');
      else if(cfg.tiktokUsername)links.push('<span>'+esc(cfg.tiktokUsername)+'</span>');
      if(cfg.lineUrl&&/^https?:\/\//i.test(cfg.lineUrl))links.push('<a href="'+esc(cfg.lineUrl)+'" target="_blank" rel="noopener">LINE OA</a>');
      contacts.innerHTML=links.length?'<div class="tiny muted">ช่องทางติดต่อ</div>'+links.join(' · '):'';
      contacts.hidden=!links.length;
    }
  }
  function serviceCover(s){
    if(s&&s.coverUrl)return '<img src="'+esc(s.coverUrl)+'" alt="รูปปก '+esc(s.name||'บริการ')+'" loading="lazy">';
    return '<div class="service-image-placeholder">'+icon('image')+'<span>ไม่มีรูปปก</span></div>';
  }
  function bookingServicePreview(s){
    if(!s)return '<div class="booking-service-empty">กรุณาเลือกบริการ</div>';
    return '<div class="booking-service-preview">'+(s.coverUrl?'<img src="'+esc(s.coverUrl)+'" alt="รูปปกบริการ">':'<div class="booking-service-preview-placeholder">'+icon('image')+'</div>')+'<div class="booking-service-preview-info"><strong>'+esc(s.name)+'</strong><span>'+(s.is_free?'ฟรี':money(s.price_satang))+' · '+formatDurationMinutes(s.duration_minutes)+'</span><p>'+esc(s.description||'')+'</p></div></div>';
  }
  function renderServices(services){
    const root=$('#service-list');
    if(!services.length){root.innerHTML='<div class="empty">ยังไม่มีบริการเปิดรับจอง</div>';return}
    root.innerHTML=services.map(s=>'<article class="card"><div class="service-image">'+serviceCover(s)+'</div><div class="card-body"><div class="pill-row"><span class="tag">'+esc(s.category_name||'บริการ')+'</span>'+(s.is_free?'<span class="tag tag-free">ฟรี</span>':'')+'</div><h3 style="margin-top:10px">'+esc(s.name)+'</h3><p>'+esc(s.description||'บริการออนไลน์ เลือกรอบและจองได้จากเว็บไซต์')+'</p><div class="price-row"><span class="price">'+(s.is_free?'ฟรี':money(s.price_satang))+'</span><span class="tiny muted">'+formatDurationMinutes(s.duration_minutes)+'</span></div><button class="btn btn-primary btn-block" data-service="'+esc(s.id)+'">จองบริการนี้</button></div></article>').join('');
    root.querySelectorAll('[data-service]').forEach(b=>b.onclick=()=>bookingModal(services.find(s=>s.id===b.dataset.service),window.__sessions||[]));
  }
  function renderSessions(sessions){window.__sessions=sessions;const root=$('#live-list');if(!sessions.length){root.innerHTML='<div class="empty">ยังไม่มีรอบที่เปิดรับจองในขณะนี้</div>';return}root.innerHTML=sessions.map(s=>'<article class="info-card"><div class="pill-row"><span class="status '+(s.status==='LIVE'?'ok':'info')+'">'+(s.status==='LIVE'?'กำลัง LIVE':'เปิดรับจอง')+'</span></div><h3 style="margin-top:12px">'+esc(s.title)+'</h3><p>'+fmtDate(s.starts_at)+'</p><div class="divider"></div><div class="tiny muted">คิวที่จองแล้ว '+Number(s.booked_count||0)+(s.max_queue?' / '+s.max_queue:'')+'</div><button class="btn btn-secondary btn-block" style="margin-top:12px" data-session="'+esc(s.id)+'">เลือกจองรอบนี้</button></article>').join('');root.querySelectorAll('[data-session]').forEach(b=>b.onclick=()=>bookingModal(null,sessions, b.dataset.session))}
  function bookingModal(service,sessions,sessionId){
    const allServices=window.__services||[];
    const initial=service||allServices[0]||null;
    const opts=(sessions||[]).map(s=>'<option value="'+esc(s.id)+'" '+(s.id===sessionId?'selected':'')+'>'+esc(s.title)+' — '+fmtDate(s.starts_at)+'</option>').join('');
    const serviceOpts=allServices.map(s=>'<option value="'+esc(s.id)+'" '+(initial&&s.id===initial.id?'selected':'')+'>'+esc(s.name)+' — '+(s.is_free?'ฟรี':money(s.price_satang))+'</option>').join('');
    openModal('จองบริการออนไลน์','<form id="booking-form"><div class="form-grid"><div class="field full"><label>เลือกรายการบริการ *</label><div id="booking-service-preview">'+bookingServicePreview(initial)+'</div><select name="serviceId" required>'+serviceOpts+'</select></div><div class="field full"><label>เลือกรอบให้บริการ *</label><select name="sessionId" required><option value="">เลือกรอบ</option>'+opts+'</select></div><div class="field"><label>ชื่อที่ใช้เรียก *</label><input name="displayName" maxlength="80" required placeholder="ชื่อเล่นของคุณ" /></div><div class="field"><label>TikTok Username</label><input name="tiktokUsername" maxlength="80" placeholder="@username" /></div><div class="field"><label>เบอร์ติดต่อ (ไม่บังคับ)</label><input name="phone" maxlength="30" placeholder="เบอร์โทรศัพท์" /></div><div class="field"><label>LINE ID (ไม่บังคับ)</label><input name="lineId" maxlength="80" placeholder="LINE ID" /></div><div class="field full"><label>รายละเอียดหรือคำถาม</label><textarea name="question" maxlength="1500" placeholder="ระบุรายละเอียดที่ต้องการให้ผู้ให้บริการทราบ"></textarea></div><div class="field full"><label class="tiny"><input type="checkbox" name="allowLiveReading" checked style="width:auto" /> อนุญาตให้แสดงชื่อและคำถามตามความเหมาะสมขณะให้บริการแบบไลฟ์</label><label class="tiny"><input type="checkbox" name="agree" required style="width:auto" /> ยอมรับเงื่อนไขการจองและนโยบายความเป็นส่วนตัว</label></div></div><div class="modal-foot"><button type="button" class="btn btn-soft" data-close-form>ยกเลิก</button><button class="btn btn-primary" type="submit">ยืนยันการจอง</button></div></form>','',true);
    $('#booking-form [data-close-form]').onclick=closeModal;
    $('#booking-form [name="serviceId"]').onchange=()=>{const selected=allServices.find(s=>s.id===$('#booking-form [name="serviceId"]').value);$('#booking-service-preview').innerHTML=bookingServicePreview(selected)};
    $('#booking-form').onsubmit=async e=>{
      e.preventDefault();const f=new FormData(e.currentTarget),btn=e.currentTarget.querySelector('[type=submit]');btn.disabled=true;
      try{
        const result=await api('/api/bookings',{method:'POST',body:JSON.stringify({serviceId:f.get('serviceId'),sessionId:f.get('sessionId'),displayName:f.get('displayName'),tiktokUsername:f.get('tiktokUsername'),phone:f.get('phone'),lineId:f.get('lineId'),question:f.get('question'),allowLiveReading:f.get('allowLiveReading')==='on',idempotencyKey:crypto.randomUUID()})});
        localStorage.setItem('qonline_token_'+result.bookingNo,result.publicToken);closeModal();
        if(result.isFree){showBookingResult(result,null)}else{
          showBookingResult(result,null);
          try{const qr=await api('/api/payments/'+encodeURIComponent(result.bookingNo)+'/qr',{method:'POST',body:JSON.stringify({token:result.publicToken})});showBookingResult(result,qr)}
          catch(err){toast(err.message,'error')}
        }
      }catch(err){toast(err.message,'error');btn.disabled=false}
    };
  }
  function showBookingResult(result,qr){
  if(window.__qOnlineCountdown)clearInterval(window.__qOnlineCountdown);window.__qOnlineCountdown=null;
  const deadline=result.paymentExpiresAt||(qr&&qr.expiresAt)||null;
  const image=qr&&qr.qrImage?'<img alt="PromptPay QR Code" src="'+qr.qrImage+'" style="width:220px;height:220px;object-fit:contain;border:1px solid var(--line);border-radius:14px;padding:8px;margin:10px auto;display:block">':'';
  const timer=!result.isFree&&deadline?'<div class="payment-deadline-card"><div class="payment-deadline-heading">เวลาที่เหลือในการชำระเงิน</div><div class="payment-countdown" id="modal-payment-countdown">10:00</div><p>หากหมดเวลา ระบบจะยกเลิกรายการจองอัตโนมัติ</p></div>':'';
  const payment=qr?'<div class="field full" style="text-align:center"><strong>สแกน QR Code เพื่อชำระเงิน</strong>'+image+'<div class="price">'+money(result.amountSatang)+'</div><p class="helper">กรุณาชำระและอัปโหลดสลิปภายในเวลาที่เหลือ</p><form id="slip-form"><input type="hidden" name="token" value="'+esc(result.publicToken)+'"><div class="field"><label>อัปโหลดสลิปการโอนเงิน</label><input type="file" name="slip" accept="image/png,image/jpeg" required></div><button class="btn btn-primary btn-block" style="margin-top:12px">ส่งสลิปเพื่อตรวจสอบ</button></form></div>':'';
  const free=result.isFree?'<div class="status ok">จองบริการฟรีสำเร็จ</div><p class="muted">คุณได้รับคิวแล้ว สามารถติดตามสถานะได้จากเลขที่จอง</p>':'';
  openModal('ทำรายการจองสำเร็จ','<div style="text-align:center"><div class="status '+(result.isFree?'ok':'info')+'">'+(result.isFree?'ยืนยันคิวแล้ว':'รอชำระเงิน')+'</div><div class="tiny muted" style="margin-top:15px">เลขที่จอง</div><div class="tracking-no" style="font-size:30px">'+esc(result.bookingNo)+'</div><p class="muted">'+esc(result.serviceName||'')+'</p>'+free+timer+payment+'<p class="helper">โปรดเก็บเลขที่จองและใช้ลิงก์ติดตามคิวเพื่อดูสถานะ</p></div><div class="modal-foot"><button class="btn btn-primary" id="close-result">ปิด</button><button class="btn btn-soft" id="track-result">ติดตามคิว</button></div>','',true);
  $('#close-result').onclick=closeModal;$('#track-result').onclick=()=>{closeModal();trackModal(result.bookingNo)};
  if(!result.isFree&&deadline){
    const endAt=Date.parse(deadline);let expiredCheck=false;
    const tick=()=>{const left=Math.max(0,Math.ceil((endAt-Date.now())/1000));const node=$('#modal-payment-countdown');if(node)node.textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');if(left===0&&!expiredCheck){expiredCheck=true;clearInterval(window.__qOnlineCountdown);window.__qOnlineCountdown=null;api('/api/queue/'+encodeURIComponent(result.bookingNo)+'?token='+encodeURIComponent(result.publicToken)).then(()=>{closeModal();trackModal(result.bookingNo)}).catch(e=>toast(e.message,'error'))}};
    tick();window.__qOnlineCountdown=setInterval(tick,1000);
  }
  const sf=$('#slip-form');if(sf)sf.onsubmit=async e=>{e.preventDefault();const file=sf.querySelector('[name=slip]').files[0];const fd=new FormData();fd.append('token',result.publicToken);fd.append('slip',file);const b=sf.querySelector('button');b.disabled=true;try{const r=await api('/api/payments/'+encodeURIComponent(result.bookingNo)+'/slip',{method:'POST',body:fd});toast(r.message||'ส่งสลิปแล้ว',['DUPLICATE','REJECTED','FAILED'].includes(r.status)?'error':undefined);closeModal();trackModal(result.bookingNo)}catch(err){toast(err.message,'error');b.disabled=false}};
}
async function trackModal(prefill){
  openModal('ติดตามคิว','<form id="track-form"><div class="field"><label>เลขที่จอง</label><input name="bookingNo" value="'+esc(prefill||'')+'" required placeholder="เช่น QO-261201-AB12" /></div><button class="btn btn-primary btn-block" style="margin-top:15px">ค้นหาสถานะ</button></form><div id="track-result-body"></div>','',false);
  const lookup=async(no,token)=>{const r=await api('/api/queue/'+encodeURIComponent(no)+'?token='+encodeURIComponent(token));renderTrack(r,no,token);};
  $('#track-form').onsubmit=async e=>{e.preventDefault();const no=e.currentTarget.bookingNo.value.trim();const token=localStorage.getItem('qonline_token_'+no);if(!token){toast('ไม่พบรหัสจองในระบบ','error');return}try{await lookup(no,token)}catch(err){toast(err.message,'error')}};
  if(prefill){const token=localStorage.getItem('qonline_token_'+prefill);if(token)$('#track-form').requestSubmit()}
}
function renderTrack(r,bookingNo,token){
  if(window.__qOnlineCountdown)clearInterval(window.__qOnlineCountdown);
  if(window.__qOnlineTrackRefresh)clearInterval(window.__qOnlineTrackRefresh);
  window.__qOnlineCountdown=null;window.__qOnlineTrackRefresh=null;
  const x=$('#track-result-body');if(!x)return;
  const cls=r.statusKind==='expired'?'gray':r.statusKind==='payment'?'wait':r.statusKind==='completed'?'ok':'info';
  const hasQueue=Boolean(r.ticketNo);
  const stats=hasQueue?'<div class="track-stats"><div class="track-stat"><span class="tiny muted">คิวก่อนหน้า</span><strong>'+Number(r.peopleAhead||0)+'</strong></div><div class="track-stat"><span class="tiny muted">เวลารอโดยประมาณ</span><strong>'+Number(r.estimatedMinutes||0)+' นาที</strong></div></div>':'';
  const timer=r.awaitingPayment?'<div class="payment-deadline-card"><div class="payment-deadline-heading">เวลาที่เหลือในการชำระเงิน</div><div class="payment-countdown" id="payment-countdown">10:00</div><p>กรุณาชำระเงินภายในเวลาที่กำหนด หากหมดเวลา ระบบจะยกเลิกรายการจองอัตโนมัติ แต่คุณยังใช้เลขที่จองนี้ตรวจสอบสถานะย้อนหลังได้</p></div>':'';
  const notice=r.paymentNotice?'<div class="payment-result-note"><strong>'+esc(r.displayStatus||'ตรวจสอบการชำระเงิน')+'</strong><p>'+esc(r.paymentNotice)+'</p><p class="tiny muted">คุณสามารถส่งสลิปฉบับใหม่ได้ภายในเวลาชำระเงินที่เหลือ โดยระบบจะตรวจสอบไฟล์และเลขอ้างอิงธุรกรรมซ้ำอีกครั้ง</p></div>':'';
  const qrArea=r.canPay?'<section class="tracking-qr-card"><div class="tracking-qr-title">QR Code สำหรับชำระเงิน</div><div id="tracking-qr-panel" class="tracking-qr-panel"><div class="tracking-qr-loading">กำลังเตรียม QR Code...</div></div><p class="tracking-qr-note">สแกน QR Code เพื่อชำระเงินตามยอดที่แสดง และบันทึกรูปไว้ใช้ชำระเงินได้</p></section>':'';
  const expired=r.statusKind==='expired'?'<div class="payment-expired-note"><strong>หมดเวลาชำระเงิน รายการจองถูกยกเลิกแล้ว</strong><p>คุณยังสามารถใช้เลขที่จองนี้และอุปกรณ์เดิมเพื่อตรวจสอบสถานะได้ รายการนี้จะไม่เข้าสู่คิว</p></div>':'';
  x.innerHTML='<div class="divider"></div><div class="tracking"><div class="pill-row"><span class="status '+cls+'">'+esc(r.displayStatus||'กำลังดำเนินการ')+'</span></div>'+timer+notice+qrArea+expired+'<div class="tiny muted" style="margin-top:12px">หมายเลขคิว</div><div class="tracking-no">'+esc(r.ticketNo||(r.awaitingPayment?'ยังไม่ได้รับคิว':'—'))+'</div><strong>'+esc(r.serviceName||'')+'</strong>'+stats+'<div class="tiny muted">เลขที่จอง '+esc(r.bookingNo)+'</div>'+(hasQueue?'<p class="helper">เวลารอเป็นค่าประมาณและอาจเปลี่ยนตามการให้บริการจริง</p>':'')+'</div>';
  if(r.canPay&&bookingNo&&token)loadTrackingQr(bookingNo,token,r.amountSatang);
  if(r.awaitingPayment&&r.paymentExpiresAt&&bookingNo&&token){
    const deadline=Date.parse(r.paymentExpiresAt);let checking=false;
    const refresh=async()=>{if(checking)return;checking=true;try{const next=await api('/api/queue/'+encodeURIComponent(bookingNo)+'?token='+encodeURIComponent(token));renderTrack(next,bookingNo,token)}catch(e){toast(e.message,'error')}finally{checking=false}};
    const tick=()=>{const seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000));const mm=String(Math.floor(seconds/60)).padStart(2,'0'),ss=String(seconds%60).padStart(2,'0');const node=$('#payment-countdown');if(node)node.textContent=mm+':'+ss;if(seconds<=0){if(window.__qOnlineCountdown)clearInterval(window.__qOnlineCountdown);window.__qOnlineCountdown=null;refresh()}};
    tick();window.__qOnlineCountdown=setInterval(tick,1000);
    window.__qOnlineTrackRefresh=setInterval(refresh,5000);
  }
}
function trackingQrMarkup(qr,bookingNo,amountSatang){
  return '<div class="tracking-qr-image-wrap"><img class="tracking-qr-image" src="'+qr.qrImage+'" alt="QR Code ชำระเงิน"></div><div class="tracking-qr-amount">'+money(amountSatang||qr.amountSatang||0)+'</div><button type="button" class="btn btn-primary btn-block" id="save-tracking-qr">'+icon('download')+' บันทึก QR Code</button><div class="tracking-qr-expiry">QR ใช้ได้ถึง '+esc(fmtDate(qr.expiresAt))+'</div><form id="tracking-slip-form" class="tracking-slip-form"><div class="field"><label>อัปโหลดสลิปธนาคาร (PNG / JPG)</label><input type="file" name="slip" accept="image/png,image/jpeg" required></div><button type="submit" class="btn btn-soft btn-block">ส่งสลิปเพื่อตรวจสอบ</button></form>';
}
async function loadTrackingQr(bookingNo,token,amountSatang){
  window.__qOnlineTrackQrCache=window.__qOnlineTrackQrCache||{};
  const cache=window.__qOnlineTrackQrCache,existing=cache[bookingNo],panel=$('#tracking-qr-panel');
  if(!panel)return;
  if(existing?.qr&&Date.parse(existing.qr.expiresAt)>Date.now()){
    panel.innerHTML=trackingQrMarkup(existing.qr,bookingNo,amountSatang);
    bindTrackingQrSave(existing.qr,bookingNo);bindTrackingSlipUpload(bookingNo,token);return;
  }
  if(existing?.loading)return;
  if(existing?.retryAt>Date.now()){
    panel.innerHTML='<div class="tracking-qr-error">'+esc(existing.error||'ยังไม่สามารถโหลด QR Code ได้')+'</div><button type="button" class="btn btn-soft btn-block" id="retry-tracking-qr">ลองอีกครั้ง</button>';
    $('#retry-tracking-qr').onclick=()=>{delete cache[bookingNo];loadTrackingQr(bookingNo,token,amountSatang)};return;
  }
  cache[bookingNo]={loading:true};
  panel.innerHTML='<div class="tracking-qr-loading">กำลังเตรียม QR Code...</div>';
  try{
    const qr=await api('/api/payments/'+encodeURIComponent(bookingNo)+'/qr',{method:'POST',body:JSON.stringify({token})});
    cache[bookingNo]={qr};
    const current=$('#tracking-qr-panel');
    if(current){current.innerHTML=trackingQrMarkup(qr,bookingNo,amountSatang);bindTrackingQrSave(qr,bookingNo);bindTrackingSlipUpload(bookingNo,token)}
  }catch(error){
    cache[bookingNo]={error:error.message,retryAt:Date.now()+10000};
    const current=$('#tracking-qr-panel');
    if(current){current.innerHTML='<div class="tracking-qr-error">'+esc(error.message||'ไม่สามารถสร้าง QR Code ได้')+'</div><button type="button" class="btn btn-soft btn-block" id="retry-tracking-qr">ลองอีกครั้ง</button>';$('#retry-tracking-qr').onclick=()=>{delete cache[bookingNo];loadTrackingQr(bookingNo,token,amountSatang)}}
  }
}
function bindTrackingQrSave(qr,bookingNo){
  const button=$('#save-tracking-qr');if(!button)return;
  button.onclick=()=>{
    const ext=(qr.mimeType||'image/png').includes('jpeg')?'jpg':(qr.mimeType||'image/png').includes('webp')?'webp':'png';
    const link=document.createElement('a');link.href=qr.qrImage;link.download='Q-Online-'+bookingNo+'-QR.'+ext;
    document.body.appendChild(link);link.click();link.remove();
  };
}
function bindTrackingSlipUpload(bookingNo,token){
  const form=$('#tracking-slip-form');if(!form)return;
  form.onsubmit=async e=>{
    e.preventDefault();
    const file=form.querySelector('[name="slip"]').files[0];if(!file)return;
    const fd=new FormData();fd.append('token',token);fd.append('slip',file,file.name);
    const button=form.querySelector('[type="submit"]');button.disabled=true;button.textContent='กำลังตรวจสอบสลิป...';
    try{
      const result=await api('/api/payments/'+encodeURIComponent(bookingNo)+'/slip',{method:'POST',body:fd});
      toast(result.message||'ตรวจสอบสลิปเรียบร้อย',['DUPLICATE','REJECTED','FAILED'].includes(result.status)?'error':undefined);
      const latest=await api('/api/queue/'+encodeURIComponent(bookingNo)+'?token='+encodeURIComponent(token));
      renderTrack(latest,bookingNo,token);
    }catch(error){toast(error.message,'error');button.disabled=false;button.textContent='ส่งสลิปเพื่อตรวจสอบ'}
  };
}
function dashboardLogin(){app.innerHTML='<div class="admin-login"><div class="login-card"><div class="login-brand"><div class="brand-mark">'+icon('shield')+'</div><h1>Q-Online Admin</h1><p>เข้าสู่ระบบจัดการร้านค้า</p></div><form id="login-form"><div class="field"><label>รหัสเข้าใช้งาน</label><input type="password" name="password" required autocomplete="current-password" placeholder="กรอกรหัสเข้าใช้งาน" /></div><button class="btn btn-primary btn-block" style="margin-top:18px">เข้าสู่ระบบ</button><div class="helper" style="text-align:center;margin-top:15px">เฉพาะผู้ดูแลระบบที่ได้รับอนุญาต</div></form></div></div>';$('#login-form').onsubmit=async e=>{e.preventDefault();const b=e.currentTarget.querySelector('button');b.disabled=true;try{await api('/api/admin/login',{method:'POST',body:JSON.stringify({password:e.currentTarget.password.value})});await dashboard()}catch(err){toast(err.message,'error');b.disabled=false;e.currentTarget.password.value=''}}}
  const nav=[['ภาพรวม','overview','grid','ภาพรวม'],['ระบบให้บริการ','section'],['จัดการคิว','queue','list','คิว'],['รายการจอง','bookings','calendar','การจอง'],['รอบให้บริการ','sessions','calendar','รอบให้บริการ'],['จัดการบริการ','section'],['รายการบริการ','services','book','บริการ'],['การเงิน','section'],['การชำระเงิน','payments','wallet','การชำระเงิน'],['ลูกค้า','customers','users','ลูกค้า'],['รายงาน','reports','chart','รายงาน'],['ตั้งค่า','settings','settings','ตั้งค่า']];
  async function dashboard(){const me=await api('/api/admin/me');if(!me.authenticated){dashboardLogin();return}app.innerHTML='<div class="admin-shell"><div class="admin-layout"><aside class="sidebar" id="sidebar"><div class="side-brand"><span class="brand-mark">'+icon('spark')+'</span> Q-Online</div><div class="side-section">MAIN MENU</div><button class="side-link active" data-page="overview">'+icon('grid')+' ภาพรวม</button><div class="side-section">SERVICE MANAGEMENT</div><button class="side-link" data-page="queue">'+icon('list')+' จัดการคิว</button><button class="side-link" data-page="bookings">'+icon('calendar')+' รายการจอง</button><button class="side-link" data-page="sessions">'+icon('calendar')+' รอบให้บริการ</button><div class="side-section">CATALOG</div><button class="side-link" data-page="services">'+icon('book')+' รายการบริการ</button><div class="side-section">MANAGEMENT</div><button class="side-link" data-page="payments">'+icon('wallet')+' การชำระเงิน</button><button class="side-link" data-page="customers">'+icon('users')+' ลูกค้า</button><button class="side-link" data-page="reports">'+icon('chart')+' รายงาน</button><button class="side-link" data-page="settings">'+icon('settings')+' ตั้งค่า</button><div class="divider"></div><button class="side-link" id="logout">'+icon('logout')+' ออกจากระบบ</button></aside><main class="admin-main"><header class="admin-top"><div style="display:flex;align-items:center;gap:11px"><button class="mobile-menu" id="sidebar-toggle">'+icon('menu')+'</button><h2 id="page-title">ภาพรวม</h2></div><div class="pill-row"><span class="status ok">ระบบพร้อมใช้งาน</span><span class="tiny muted">Admin</span></div></header><div class="admin-content" id="admin-content"></div></main></div></div>';
    $('#logout').onclick=async()=>{try{await api('/api/admin/logout',{method:'POST',body:'{}'})}catch{}dashboardLogin()};$('#sidebar-toggle').onclick=()=>$('#sidebar').classList.toggle('open');$('#sidebar').querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>adminPage(b.dataset.page));adminPage('overview')}
  let adminCache={};
  async function renderOverview(root,requestedDate=''){
  if(window.__qOnlineDashboardMidnightTimer){
    clearTimeout(window.__qOnlineDashboardMidnightTimer);
    window.__qOnlineDashboardMidnightTimer=null;
  }
  const endpoint='/api/admin/dashboard'+(requestedDate?'?date='+encodeURIComponent(requestedDate):'');
  const d=await api(endpoint);
  const activeDate=d.selectedDate||d.todayDate;
  const bookingLabel=d.isToday?'การจองวันนี้':'การจองวันที่เลือก';
  const revenueLabel=d.isToday?'รายได้วันนี้':'รายได้วันที่เลือก';
  const recentTitle=d.isToday?'คิวล่าสุดวันนี้':'คิวของวันที่เลือก';
  root.innerHTML=
    '<div class="overview-datebar">'+
      '<div class="overview-date-copy"><strong>สรุปข้อมูลรายวัน</strong><span>ข้อมูลจะเริ่มนับใหม่เวลา 00:00 น. และยังเลือกดูย้อนหลังได้</span></div>'+
      '<div class="overview-date-controls"><label for="overview-date">เลือกวันที่</label><input id="overview-date" type="date" value="'+esc(activeDate)+'" max="'+esc(d.todayDate)+'"><button type="button" class="btn btn-soft" id="overview-today" '+(d.isToday?'disabled':'')+'>วันนี้</button></div>'+
    '</div>'+
    '<div class="stats-grid">'+
      [[bookingLabel,d.todayBookings||0],['คิวรอให้บริการ (ปัจจุบัน)',d.waiting||0],['กำลังให้บริการ (ปัจจุบัน)',d.inService||0],[revenueLabel,money(d.todayRevenue||0)]]
      .map(x=>'<div class="stat-card"><span>'+x[0]+'</span><strong>'+x[1]+'</strong></div>').join('')+
    '</div>'+
    '<section class="panel"><div class="panel-head"><h3>'+recentTitle+'</h3><button class="btn btn-soft" data-goto="queue">ดูคิวทั้งหมด</button></div>'+
    '<div class="table-wrap"><table><thead><tr><th>คิว</th><th>ลูกค้า</th><th>บริการ</th><th>สถานะ</th></tr></thead><tbody>'+
    ((d.recentQueue||[]).map(q=>'<tr><td>'+esc(q.ticket_no||'-')+'</td><td>'+esc(q.display_name)+'</td><td>'+esc(q.service_name_snapshot)+'</td><td>'+statusTag(q.queue_status||q.status)+'</td></tr>').join('')||'<tr><td colspan="4" class="empty">ไม่มีรายการในวันที่เลือก</td></tr>')+
    '</tbody></table></div></section>';
  root.querySelector('#overview-date').onchange=e=>{
    if(e.target.value)renderOverview(root,e.target.value).catch(error=>toast(error.message,'error'));
  };
  root.querySelector('#overview-today').onclick=()=>renderOverview(root).catch(error=>toast(error.message,'error'));
  root.querySelector('[data-goto]').onclick=()=>adminPage('queue');
  // If today's dashboard stays open across midnight, automatically switch to the new Bangkok day.
  const watchedDate=activeDate;
  if(watchedDate===d.todayDate){
    const nextBangkokMidnight=Date.parse(bangkokCalendarDate()+'T00:00:00.000Z')+24*60*60*1000-7*60*60*1000;
    const delay=Math.max(1000,nextBangkokMidnight-Date.now()+250);
    window.__qOnlineDashboardMidnightTimer=setTimeout(()=>{
      const control=root.querySelector('#overview-date');
      if(!control){window.__qOnlineDashboardMidnightTimer=null;return}
      if(bangkokCalendarDate()!==control.value)renderOverview(root).catch(error=>toast(error.message,'error'));
      else renderOverview(root).catch(error=>toast(error.message,'error'));
    },delay);
  }
}
function bangkokCalendarDate(){
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const values=Object.fromEntries(parts.map(part=>[part.type,part.value]));
  return values.year+'-'+values.month+'-'+values.day;
}
  async function adminPage(page){$('#sidebar').classList.remove('open');$('#sidebar').querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page));const titles={overview:'ภาพรวมร้านค้า',queue:'จัดการคิว',bookings:'รายการจอง',sessions:'รอบให้บริการ',services:'รายการบริการ',payments:'การชำระเงิน',customers:'ลูกค้า',reports:'รายงาน',settings:'ตั้งค่าระบบ'};$('#page-title').textContent=titles[page]||page;const root=$('#admin-content');root.innerHTML='<div class="panel"><div class="empty">กำลังโหลดข้อมูล...</div></div>';try{if(page==='overview'){await renderOverview(root)}
      else if(page==='queue'){const d=await api('/api/admin/queue');root.innerHTML='<div class="toolbar queue-toolbar"><select id="queue-session"><option value="">ทุกรอบ</option>'+(d.sessions||[]).map(s=>'<option value="'+esc(s.id)+'">'+esc(s.title)+'</option>').join('')+'</select><button class="btn btn-soft" id="queue-refresh">'+icon('refresh')+' รีเฟรช</button><button class="btn btn-primary" id="open-queue-board">'+icon('monitor')+' หน้าจอคิว</button></div><div class="admin-grid"><section class="panel"><div class="panel-head"><h3>คิวที่รอเรียก / กำลังให้บริการ</h3></div><div id="queue-list"></div></section><section class="panel"><div class="panel-head"><h3>คิวที่เสร็จสิ้นล่าสุด</h3></div><div id="done-list"></div></section></div>';renderAdminQueue(d);$('#queue-refresh').onclick=()=>adminPage('queue');$('#queue-session').onchange=()=>{const id=$('#queue-session').value;renderAdminQueue(d,id)};$('#open-queue-board').onclick=()=>openQueueBoard($('#queue-session').value)}
      else if(page==='bookings'){const d=await api('/api/admin/bookings');root.innerHTML='<section class="panel"><div class="panel-head"><h3>รายการจองทั้งหมด</h3><button class="btn btn-soft" id="reload">รีเฟรช</button></div><div class="table-wrap"><table><thead><tr><th>เลขที่จอง</th><th>ลูกค้า</th><th>บริการ</th><th>ยอดเงิน</th><th>ชำระเงิน</th><th>คิว</th><th>เวลา</th><th>จัดการ</th></tr></thead><tbody>'+d.bookings.map(b=>'<tr><td>'+esc(b.booking_no)+'</td><td>'+esc(b.display_name)+'</td><td>'+esc(b.service_name_snapshot)+'</td><td>'+money(b.price_satang)+'</td><td>'+statusTag(b.payment_status)+'</td><td>'+statusTag(b.queue_status||b.status)+'</td><td>'+fmtDate(b.created_at)+'</td><td><button class="btn btn-danger btn-booking-delete" data-delete-booking="'+esc(b.id)+'" '+(b.queue_status==='IN_PROGRESS'?'disabled title="กำลังให้บริการอยู่"':'')+'>'+icon('trash-2')+' ลบ</button></td></tr>').join('')+'</tbody></table></div></section>';$('#reload').onclick=()=>adminPage('bookings');root.querySelectorAll('[data-delete-booking]').forEach(btn=>btn.onclick=()=>confirmModal('ยืนยันลบรายการจอง','รายการนี้จะหายจากตารางจองปกติ คิวที่ยังรอเรียกจะถูกยกเลิก แต่ประวัติการชำระเงินและสลิปจะยังเก็บไว้ การลบไม่ใช่การคืนเงิน',async()=>{try{const result=await api('/api/admin/bookings/'+encodeURIComponent(btn.dataset.deleteBooking),{method:'DELETE'});toast('ลบสำเร็จ');adminPage('bookings')}catch(error){toast(error.message,'error')}}))}
      else if(page==='services'){const d=await api('/api/admin/services');adminCache.services=d.services;root.innerHTML='<section class="panel"><div class="panel-head"><h3>จัดการรายการบริการ</h3><button class="btn btn-primary" id="add-service">'+icon('plus')+' เพิ่มบริการ</button></div><div class="table-wrap"><table><thead><tr><th>ชื่อบริการ</th><th>ราคา</th><th>ระยะเวลา</th><th>สถานะ</th><th>จัดการ</th></tr></thead><tbody>'+d.services.map(s=>'<tr><td><div class="admin-service-cell">'+(s.coverUrl?'<img src="'+esc(s.coverUrl)+'" alt="" loading="lazy">':'<span class="admin-service-placeholder">'+icon('image')+'</span>')+'<strong>'+esc(s.name)+'</strong></div></td><td>'+(s.is_free?'ฟรี':money(s.price_satang))+'</td><td>'+formatDurationMinutes(s.duration_minutes)+'</td><td>'+statusTag(s.is_active?'ACTIVE':'INACTIVE')+'</td><td><div class="booking-actions"><button class="btn btn-soft" data-edit="'+esc(s.id)+'">แก้ไข</button><button class="btn btn-danger" data-delete-service="'+esc(s.id)+'">'+icon('trash-2')+' ลบ</button></div></td></tr>').join('')+'</tbody></table></div></section>';$('#add-service').onclick=()=>serviceForm();root.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>serviceForm(d.services.find(s=>s.id===b.dataset.edit)));root.querySelectorAll('[data-delete-service]').forEach(b=>b.onclick=()=>confirmModal('ยืนยันลบบริการ','บริการนี้จะถูกซ่อนจากหน้าเว็บและปิดการจองใหม่ รายการจองเดิมและชื่อบริการในประวัติจะยังคงอยู่',async()=>{const result=await api('/api/admin/services/'+encodeURIComponent(b.dataset.deleteService),{method:'DELETE'});toast('ลบสำเร็จ');adminPage('services')}))}
      else if(page==='sessions'){const d=await api('/api/admin/sessions');root.innerHTML='<section class="panel"><div class="panel-head"><h3>รอบให้บริการ</h3><button class="btn btn-primary" id="add-session">'+icon('plus')+' สร้างรอบ</button></div><div class="table-wrap"><table><thead><tr><th>ชื่อรอบ</th><th>วันเวลา</th><th>สถานะ</th><th>คิว</th><th>จัดการ</th></tr></thead><tbody>'+d.sessions.map(s=>'<tr><td>'+esc(s.title)+'</td><td>'+fmtDate(s.starts_at)+'</td><td>'+statusTag(s.status)+'</td><td>'+Number(s.queue_counter||0)+(s.max_queue?' / '+s.max_queue:'')+'</td><td><div class="booking-actions"><button class="btn btn-soft" data-toggle="'+esc(s.id)+'" data-open="'+(s.booking_open?0:1)+'">'+(s.booking_open?'ปิดรับคิว':'เปิดรับคิว')+'</button><button class="btn btn-danger" data-delete-session="'+esc(s.id)+'">'+icon('trash-2')+' ลบ</button></div></td></tr>').join('')+'</tbody></table></div></section>';$('#add-session').onclick=()=>sessionForm();root.querySelectorAll('[data-toggle]').forEach(b=>b.onclick=async()=>{try{await api('/api/admin/sessions/'+b.dataset.toggle,{method:'PATCH',body:JSON.stringify({bookingOpen:Number(b.dataset.open)})});toast('อัปเดตรอบแล้ว');adminPage('sessions')}catch(e){toast(e.message,'error')}});root.querySelectorAll('[data-delete-session]').forEach(b=>b.onclick=()=>confirmModal('ยืนยันลบรอบให้บริการ','ระบบจะซ่อนรอบนี้และปิดรับจอง รายการจองที่ยังไม่ชำระจะถูกยกเลิก ส่วนประวัติการจองและคิวที่เสร็จสิ้นจะยังเก็บไว้ หากยังมีคิวรอเรียกหรือกำลังให้บริการ ระบบจะไม่อนุญาตให้ลบ',async()=>{const result=await api('/api/admin/sessions/'+encodeURIComponent(b.dataset.deleteSession),{method:'DELETE'});toast('ลบสำเร็จ');adminPage('sessions')}))}
      else if(page==='payments'){const d=await api('/api/admin/payments');root.innerHTML='<section class="panel"><div class="panel-head"><h3>รายการชำระเงินและตรวจสอบสลิป</h3></div><div class="table-wrap"><table><thead><tr><th>เลขที่จอง</th><th>ลูกค้า</th><th>ยอดเงิน</th><th>สถานะ</th><th>เวลาอัปโหลด</th><th>ดำเนินการ</th></tr></thead><tbody>'+d.payments.map(p=>'<tr><td>'+esc(p.booking_no)+'</td><td>'+esc(p.display_name)+'</td><td>'+money(p.amount_satang)+'</td><td>'+statusTag(p.status)+(p.rejection_reason?'<div class="tiny muted payment-reason">'+esc(p.rejection_reason)+'</div>':'')+'</td><td>'+fmtDate(p.uploaded_at)+'</td><td>'+(p.slip_object_key?'<button class="btn btn-soft" data-slip="'+esc(p.id)+'">ดูสลิป</button> ':'')+(p.status==='VERIFYING'?'<button class="btn btn-primary" data-approve="'+esc(p.id)+'">ยืนยันรับเงิน</button> <button class="btn btn-danger" data-reject="'+esc(p.id)+'">ปฏิเสธ</button>':'')+'<button class="btn btn-danger" data-delete-payment="'+esc(p.id)+'">'+icon('trash-2')+' ลบ</button>'+'</td></tr>').join('')+'</tbody></table></div></section>';root.querySelectorAll('[data-approve]').forEach(b=>b.onclick=()=>confirmModal('ยืนยันการรับเงิน','ตรวจสอบยอดเงินจากบัญชีจริงแล้วหรือไม่?',async()=>{await api('/api/admin/payments/'+b.dataset.approve+'/approve',{method:'POST',body:'{}'});toast('ยืนยันการชำระเงินแล้ว');adminPage('payments')}));root.querySelectorAll('[data-reject]').forEach(b=>b.onclick=()=>rejectPaymentModal(b.dataset.reject));root.querySelectorAll('[data-slip]').forEach(b=>b.onclick=()=>window.open('/api/admin/payments/'+encodeURIComponent(b.dataset.slip)+'/slip','_blank','noopener'));root.querySelectorAll('[data-delete-payment]').forEach(b=>b.onclick=()=>confirmModal('ยืนยันซ่อนรายการชำระเงิน','',async()=>{const result=await api('/api/admin/payments/'+encodeURIComponent(b.dataset.deletePayment),{method:'DELETE'});toast('ลบสำเร็จ');adminPage('payments')}))}
      else if(page==='customers'){const d=await api('/api/admin/customers');root.innerHTML='<section class="panel"><div class="panel-head"><h3>ฐานข้อมูลลูกค้า</h3></div><div class="table-wrap"><table><thead><tr><th>ชื่อ</th><th>TikTok</th><th>เบอร์โทร</th><th>จำนวนจอง</th><th>ยอดใช้จ่าย</th><th>วันที่เพิ่ม</th><th>จัดการ</th></tr></thead><tbody>'+d.customers.map(c=>'<tr><td>'+esc(c.display_name)+'</td><td>'+esc(c.tiktok_username||'-')+'</td><td>'+esc(c.phone||'-')+'</td><td>'+Number(c.booking_count||0)+'</td><td>'+money(c.total_spend||0)+'</td><td>'+fmtDate(c.created_at)+'</td><td><button class="btn btn-danger" data-delete-customer="'+esc(c.id)+'">'+icon('trash-2')+' ลบ</button></td></tr>').join('')+'</tbody></table></div></section>';root.querySelectorAll('[data-delete-customer]').forEach(b=>b.onclick=()=>confirmModal('ยืนยันลบข้อมูลลูกค้า','ข้อมูลลูกค้าจะถูกซ่อนจากฐานข้อมูลลูกค้า แต่รายการจอง ยอดชำระเงิน และประวัติการให้บริการเดิมจะยังคงอยู่',async()=>{const result=await api('/api/admin/customers/'+encodeURIComponent(b.dataset.deleteCustomer),{method:'DELETE'});toast('ลบสำเร็จ');adminPage('customers')}))}
      else if(page==='reports'){const d=await api('/api/admin/dashboard');root.innerHTML='<section class="panel"><div class="panel-head"><h3>สรุปรายได้และการให้บริการ</h3></div><div class="stats-grid"><div class="stat-card"><span>รายได้วันนี้</span><strong>'+money(d.todayRevenue||0)+'</strong></div><div class="stat-card"><span>คิวสำเร็จวันนี้</span><strong>'+Number(d.completedToday||0)+'</strong></div><div class="stat-card"><span>คิวฟรีวันนี้</span><strong>'+Number(d.freeToday||0)+'</strong></div><div class="stat-card"><span>รายการรอตรวจ</span><strong>'+Number(d.verifyingPayments||0)+'</strong></div></div><div class="divider"></div><button class="btn btn-secondary" id="export-bookings">ส่งออกรายการจอง CSV</button></section>';$('#export-bookings').onclick=async()=>{const data=await api('/api/admin/bookings');const rows=[['booking_no','display_name','service','amount_satang','payment_status','created_at'],...data.bookings.map(b=>[b.booking_no,b.display_name,b.service_name_snapshot,b.price_satang,b.payment_status,b.created_at])];const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='q-online-bookings.csv';a.click();URL.revokeObjectURL(a.href)}}
      else if(page==='settings'){await window.QOnlineSettings.render(root)}
    }catch(e){root.innerHTML='<section class="panel"><div class="empty">'+esc(e.message)+'</div></section>'}}
  function statusTag(s){
    const v=String(s||'');
    const labels={
      PAID:'ชำระเงินแล้ว',
      UNPAID:'ยังไม่ชำระเงิน',
      PENDING:'รอดำเนินการ',
      PENDING_PAYMENT:'รอชำระเงิน',
      VERIFYING:'กำลังตรวจสอบ',
      APPROVED:'อนุมัติแล้ว',
      REJECTED:'ปฏิเสธแล้ว',
      DUPLICATE:'สลิปซ้ำ',
      FAILED:'ไม่สำเร็จ',
      EXPIRED:'หมดอายุ',
      WAITING:'รอเรียกคิว',
      CALLED:'เรียกคิวแล้ว',
      IN_PROGRESS:'กำลังให้บริการ',
      COMPLETED:'เสร็จสิ้น',
      SKIPPED:'ข้ามคิว',
      PAUSED:'พักคิว',
      NO_SHOW:'ไม่มาตามคิว',
      CANCELLED:'ยกเลิกแล้ว',
      ACTIVE:'เปิดใช้งาน',
      INACTIVE:'ปิดใช้งาน',
      OPEN:'เปิดรับจอง',
      CLOSED:'ปิดรับจอง',
      LIVE:'กำลังถ่ายทอดสด'
    };
    let cls='gray';
    if(['PAID','COMPLETED','ACTIVE','APPROVED','OPEN'].includes(v))cls='ok';
    else if(['WAITING','PENDING','PENDING_PAYMENT','VERIFYING','CALLED','UNPAID'].includes(v))cls='wait';
    else if(['IN_PROGRESS','LIVE'].includes(v))cls='info';
    else if(['FAILED','REJECTED','DUPLICATE','CANCELLED','EXPIRED','INACTIVE','CLOSED','NO_SHOW'].includes(v))cls='bad';
    return '<span class="status '+cls+'">'+esc(labels[v]||v)+'</span>';
  }
  async function openQueueBoard(initialSessionId=''){
  if(document.getElementById('queue-board-screen'))return;
  let selectedSessionId=initialSessionId||'',selectedQueueId=null,boardData=null,refreshTimer=null,isRefreshing=false,isBusy=false,closed=false;
  const shell=document.createElement('div');shell.id='queue-board-screen';shell.className='queue-board-screen';
  document.body.appendChild(shell);
  const close=async()=>{
    if(closed)return;closed=true;
    if(refreshTimer)clearInterval(refreshTimer);
    document.removeEventListener('keydown',onKeyDown);
    try{if(document.fullscreenElement)await document.exitFullscreen()}catch(_){}
    try{if(screen.orientation?.unlock)screen.orientation.unlock()}catch(_){}
    shell.remove();
  };
  const onKeyDown=e=>{if(e.key==='Escape'){e.preventDefault();close()}};
  document.addEventListener('keydown',onKeyDown);
  const requestFullScreen=async()=>{
    try{
      if(!document.fullscreenElement&&shell.requestFullscreen)await shell.requestFullscreen({navigationUI:'hide'});
    }catch(_){}
    try{
      if(screen.orientation?.lock)await screen.orientation.lock('landscape');
    }catch(_){}
  };
  function filteredRows(){
    return (boardData?.queue||[]).filter(q=>!selectedSessionId||q.live_session_id===selectedSessionId);
  }
  function cardDetail(q){
    if(!q)return '<div class="queue-board-empty-detail"><div class="queue-board-empty-mark">'+icon('ticket')+'</div><strong>ยังไม่มีรายการคิว</strong><span>เมื่อมีการจองและชำระเงินแล้ว คิวจะแสดงที่นี่</span></div>';
    return '<div class="queue-board-detail-ticket">'+esc(q.ticket_no)+'</div>'+
      '<div class="queue-board-detail-name">'+esc(q.display_name||'ไม่ระบุชื่อ')+'</div>'+
      '<div class="queue-board-detail-grid">'+
       '<div><span>บริการ</span><strong>'+esc(q.service_name_snapshot||'-')+'</strong></div>'+
       '<div><span>ราคา</span><strong>'+(Number(q.price_satang)===0?'ฟรี':money(q.price_satang))+'</strong></div>'+
       '<div><span>TikTok</span><strong>'+(q.tiktok_username?'@'+esc(q.tiktok_username.replace(/^@/,'')):'-')+'</strong></div>'+
       '<div><span>ระยะเวลา</span><strong>'+(Number(q.service_duration_minutes||0)>0?formatDurationMinutes(q.service_duration_minutes):'ไม่ระบุ')+'</strong></div>'+
      '</div>'+
      (q.service_description?'<div class="queue-board-detail-block"><span>รายละเอียดบริการ</span><p>'+esc(q.service_description)+'</p></div>':'')+
      (q.question?'<div class="queue-board-detail-block"><span>คำถาม / รายละเอียดที่ลูกค้าต้องการ</span><p>'+esc(q.question)+'</p></div>':'')+
      '<div class="queue-board-booking-ref">เลขที่จอง '+esc(q.booking_no||'-')+'</div>';
  }
  function render(){
    if(closed||!boardData)return;
    const all=filteredRows();
    const active=all.filter(q=>['IN_PROGRESS','CALLED'].includes(q.status)).sort((a,b)=>(a.status==='IN_PROGRESS'?-1:1)-(b.status==='IN_PROGRESS'?-1:1)||Number(a.queue_sequence)-Number(b.queue_sequence));
    const current=active[0]||null;
    const waiting=all.filter(q=>q.status==='WAITING').sort((a,b)=>Number(a.queue_sequence)-Number(b.queue_sequence));
    const upcoming=waiting.slice(0,4);
    const available=all.filter(q=>['WAITING','CALLED','IN_PROGRESS'].includes(q.status));
    let selected=available.find(q=>q.id===selectedQueueId)||current||waiting[0]||null;
    if(selected)selectedQueueId=selected.id;else selectedQueueId=null;
    const sessions=boardData.sessions||[];
    const currentBlock=current?
      '<div class="queue-board-current-card">'+
       '<div class="queue-board-current-top"><span class="queue-board-kicker">คิวปัจจุบัน</span>'+statusTag(current.status)+'</div>'+
       '<div class="queue-board-current-no">'+esc(current.ticket_no)+'</div>'+
       '<div class="queue-board-current-customer">'+esc(current.display_name||'ไม่ระบุชื่อ')+'</div>'+
       '<div class="queue-board-current-service">'+esc(current.service_name_snapshot||'')+'</div>'+
       '<div class="queue-board-current-meta">'+(current.tiktok_username?'@'+esc(current.tiktok_username.replace(/^@/,''))+' · ':'')+(Number(current.price_satang)===0?'ฟรี':money(current.price_satang))+'</div>'+
      '</div>'
      :'<div class="queue-board-no-current"><div class="queue-board-no-current-icon">'+icon('ticket')+'</div><strong>ยังไม่มีคิวปัจจุบัน</strong><span>กด “เรียกคิวถัดไป” เพื่อเริ่มเรียกคิว</span></div>';
    const nextCards=upcoming.length?upcoming.map((q,i)=>
      '<button type="button" class="queue-board-next-card '+(selected?.id===q.id?'selected':'')+'" data-board-select="'+esc(q.id)+'">'+
       '<span class="queue-board-next-order">'+(i+1)+'</span>'+
       '<span class="queue-board-next-copy"><strong>'+esc(q.ticket_no)+'</strong><small>'+esc(q.display_name||'ไม่ระบุชื่อ')+'</small><small>'+esc(q.service_name_snapshot||'')+'</small></span>'+
       '<span class="queue-board-next-status">'+(selected?.id===q.id?'เลือกอยู่':'รายละเอียด')+'</span>'+
      '</button>'
    ).join(''):'<div class="queue-board-no-next">ไม่มีคิวถัดไปในรอบนี้</div>';
    const primaryAction=current?.status==='IN_PROGRESS'
      ?'<button type="button" class="queue-board-action queue-board-action-primary" data-board-action="complete">'+icon('check-circle')+' จบคิวและเรียกถัดไป</button>'
      :current?.status==='CALLED'
        ?'<button type="button" class="queue-board-action queue-board-action-primary" data-board-action="start">'+icon('play')+' เริ่มให้บริการ</button>'
        :waiting.length
          ?'<button type="button" class="queue-board-action queue-board-action-primary" data-board-action="call-next">'+icon('megaphone')+' เรียกคิวถัดไป</button>'
          :'<button type="button" class="queue-board-action queue-board-action-primary" disabled>'+icon('check')+' ไม่มีคิวรอเรียก</button>';
    const canSkip=selected&&['WAITING','CALLED'].includes(selected.status);
    shell.innerHTML=
      '<div class="queue-board-topbar">'+
       '<div class="queue-board-brand"><span class="queue-board-brand-mark">'+icon('monitor')+'</span><div><strong>หน้าจอคิว</strong><small>Q-ONLINE · QUEUE CONTROL</small></div></div>'+
       '<div class="queue-board-top-actions">'+
        '<select id="queue-board-session"><option value="">ทุกรอบ</option>'+sessions.map(s=>'<option value="'+esc(s.id)+'" '+(s.id===selectedSessionId?'selected':'')+'>'+esc(s.title)+'</option>').join('')+'</select>'+
        '<button type="button" class="queue-board-icon-btn" id="queue-board-refresh" title="รีเฟรช">'+icon('refresh')+'</button>'+
        '<button type="button" class="queue-board-close" id="queue-board-close">'+icon('x')+' <span>ปิดหน้าจอ</span></button>'+
       '</div>'+
      '</div>'+
      '<div class="queue-board-layout">'+
       '<section class="queue-board-left">'+
        '<div class="queue-board-section-head"><div><span class="queue-board-eyebrow">NOW SERVING</span><h2>คิวปัจจุบัน</h2></div><span class="queue-board-count">'+waiting.length+' คิวรอ</span></div>'+
        currentBlock+
        '<div class="queue-board-next-section"><div class="queue-board-section-head queue-board-next-head"><div><span class="queue-board-eyebrow">UP NEXT</span><h3>คิวถัดไป <small>แสดง 4 คิว</small></h3></div></div><div class="queue-board-next-list">'+nextCards+'</div></div>'+
       '</section>'+
       '<aside class="queue-board-right">'+
        '<div class="queue-board-detail-head"><div><span class="queue-board-eyebrow">QUEUE DETAILS</span><h2>รายละเอียดคิว</h2></div><span class="queue-board-live-dot">อัปเดตอัตโนมัติ</span></div>'+
        '<div class="queue-board-detail-content">'+cardDetail(selected)+'</div>'+
        '<div class="queue-board-controls"><div class="queue-board-controls-title">ควบคุมการเรียกคิว</div>'+primaryAction+
         '<button type="button" class="queue-board-action queue-board-action-secondary" data-board-action="skip" '+(canSkip?'':'disabled')+'>'+icon('skip-forward')+' ข้ามคิว'+(selected?' · '+esc(selected.ticket_no):'')+'</button>'+
         '<div class="queue-board-control-hint">'+(current?.status==='IN_PROGRESS'?'กำลังให้บริการอยู่ เมื่อจบคิว ระบบจะเรียกคิวถัดไปให้อัตโนมัติ':current?.status==='CALLED'?'คิวถูกเรียกแล้ว สามารถเริ่มให้บริการหรือข้ามคิวได้':waiting.length?'เลือกคิวจากรายการ 4 คิวถัดไปเพื่อดูรายละเอียด หรือกดเรียกคิวถัดไป':'ยังไม่มีคิวรอเรียก')+'</div>'+
        '</div>'+
       '</aside>'+
      '</div>'+
      '<div class="queue-board-bottomline"><span>Q-Online · ระบบจัดการคิว</span><span>แสดงคิวถัดไปสูงสุด 4 คิว</span></div>';
    shell.querySelector('#queue-board-close').onclick=close;
    shell.querySelector('#queue-board-refresh').onclick=()=>refresh();
    shell.querySelector('#queue-board-session').onchange=e=>{selectedSessionId=e.target.value;selectedQueueId=null;render()};
    shell.querySelectorAll('[data-board-select]').forEach(btn=>btn.onclick=()=>{selectedQueueId=btn.dataset.boardSelect;render()});
    shell.querySelectorAll('[data-board-action]').forEach(btn=>btn.onclick=()=>runAction(btn.dataset.boardAction,selected,current,waiting));
  }
  async function refresh(){
    if(isRefreshing||closed)return;
    isRefreshing=true;
    try{
      const data=await api('/api/admin/queue');
      boardData=data;
      if(selectedQueueId&&!data.queue.some(q=>q.id===selectedQueueId&&(!selectedSessionId||q.live_session_id===selectedSessionId)))selectedQueueId=null;
      render();
    }catch(e){toast(e.message,'error')}
    finally{isRefreshing=false}
  }
  async function runAction(action,selected,current,waiting){
    if(isBusy)return;
    let target=null,endpoint=null;
    if(action==='call-next'){target=waiting[0];endpoint='call'}
    else if(action==='start'){target=current;endpoint='start'}
    else if(action==='complete'){target=current;endpoint='complete'}
    else if(action==='skip'){target=selected;endpoint='skip'}
    if(!target)return;
    isBusy=true;
    shell.querySelectorAll('[data-board-action]').forEach(b=>b.disabled=true);
    try{
      await api('/api/admin/queue/'+encodeURIComponent(target.id)+'/'+endpoint,{method:'POST',body:'{}'});
      toast(action==='complete'?'ยืนยันคิวสำเร็จ':action==='skip'?'ข้ามคิวแล้ว':action==='start'?'เริ่มให้บริการแล้ว':'เรียกคิวแล้ว');
      if(action==='call-next'||action==='start'||action==='complete')selectedQueueId=target.id;
      else selectedQueueId=null;
      await refresh();
    }catch(e){toast(e.message,'error')}
    finally{isBusy=false;if(!closed)render()}
  }
  const fullScreenPromise=requestFullScreen();
  try{await refresh()}catch(_){}
  if(!closed){
    refreshTimer=setInterval(()=>refresh(),3500);
    await fullScreenPromise;
  }
}

  function renderAdminQueue(d,sessionId){const rows=(d.queue||[]).filter(q=>!sessionId||q.live_session_id===sessionId);const live=rows.filter(q=>['CALLED','IN_PROGRESS'].includes(q.status));const done=rows.filter(q=>['COMPLETED','CANCELLED','SKIPPED','NO_SHOW'].includes(q.status)).slice(0,12);const waiting=rows.filter(q=>['WAITING','CALLED','IN_PROGRESS','PAUSED'].includes(q.status));$('#queue-list').innerHTML=waiting.length?waiting.map(q=>'<div class="queue-card '+(['CALLED','IN_PROGRESS'].includes(q.status)?'current':'')+'"><div class="panel-head"><strong>'+esc(q.ticket_no)+'</strong>'+statusTag(q.status)+'</div><div><strong>'+esc(q.display_name)+'</strong><span class="tiny muted"> · '+esc(q.tiktok_username||'')+'</span></div><div class="tiny muted">'+esc(q.service_name_snapshot)+' · '+money(q.price_satang)+'</div><div class="tiny muted">'+esc(q.question||'')+'</div><div class="queue-actions">'+(q.status==='WAITING'?'<button class="btn btn-secondary" data-qaction="call" data-id="'+q.id+'">เรียกคิว</button>':'')+(q.status==='CALLED'?'<button class="btn btn-primary" data-qaction="start" data-id="'+q.id+'">เริ่มบริการ</button>':'')+(q.status==='IN_PROGRESS'?'<button class="btn btn-primary" data-qaction="complete" data-id="'+q.id+'">จบคิวและเรียกถัดไป</button>':'')+(q.status==='WAITING'||q.status==='CALLED'?'<button class="btn btn-soft" data-qaction="skip" data-id="'+q.id+'">ข้ามคิว</button>':'')+'</div></div>').join(''):'<div class="empty">ไม่มีคิวที่กำลังดำเนินการ</div>';$('#done-list').innerHTML=done.length?done.map(q=>'<div style="padding:11px 0;border-bottom:1px solid var(--line)"><strong>'+esc(q.ticket_no)+'</strong> <span class="tiny muted">'+esc(q.display_name)+'</span><div>'+statusTag(q.status)+'</div>'+(q.status==='SKIPPED'?'<button class="btn btn-soft" data-qaction="call" data-id="'+q.id+'">เรียกคิวกลับ</button>':'')+'</div>').join(''):'<div class="empty">ยังไม่มีรายการ</div>';$('#admin-content').querySelectorAll('[data-qaction]').forEach(b=>b.onclick=async()=>{const action=b.dataset.qaction;const fn=async()=>{await api('/api/admin/queue/'+b.dataset.id+'/'+action,{method:'POST',body:'{}'});toast('อัปเดตคิวแล้ว');adminPage('queue')};if(action==='complete'||action==='skip')confirmModal(action==='complete'?'ยืนยันจบคิว':'ยืนยันข้ามคิว','ระบบจะบันทึกประวัติและอัปเดตลำดับคิว',fn);else try{await fn()}catch(e){toast(e.message,'error')}});}
  function confirmModal(title,desc,fn){openModal(title,'','<button class="btn btn-soft" data-cancel>ยกเลิก</button><button class="btn btn-primary" data-confirm>ยืนยัน</button>');$('#modal-root [data-cancel]').onclick=closeModal;$('#modal-root [data-confirm]').onclick=async()=>{const b=$('#modal-root [data-confirm]');b.disabled=true;try{await fn();closeModal()}catch(e){toast(e.message,'error');b.disabled=false}}}
  function rejectPaymentModal(id){openModal('ปฏิเสธหลักฐานการชำระเงิน','<form id="reject-form"><div class="field"><label>เหตุผลในการปฏิเสธ</label><textarea name="reason" required maxlength="255" placeholder="เช่น ยอดเงินไม่ตรง หรือไม่พบรายการเงินเข้า"></textarea></div></form>','<button class="btn btn-soft" data-cancel>ยกเลิก</button><button class="btn btn-danger" data-save>ยืนยันการปฏิเสธ</button>');$('#modal-root [data-cancel]').onclick=closeModal;$('#modal-root [data-save]').onclick=async()=>{try{await api('/api/admin/payments/'+id+'/reject',{method:'POST',body:JSON.stringify({reason:$('#reject-form [name=reason]').value})});toast('ปฏิเสธสลิปแล้ว');closeModal();adminPage('payments')}catch(e){toast(e.message,'error')}}}
  function serviceForm(service){
    const s=service||{};
    const storedDuration=Math.max(1,Number(s.duration_minutes)||10);
    const durationParts=storedDuration%1440===0?{value:storedDuration/1440,unit:'days'}:storedDuration%60===0?{value:storedDuration/60,unit:'hours'}:{value:storedDuration,unit:'minutes'};
    const existingCover=s.coverUrl?'<img src="'+esc(s.coverUrl)+'" alt="รูปปกปัจจุบัน" class="cover-preview-image">':'<div class="cover-preview-empty">'+icon('image')+'<span>ยังไม่มีรูปปก</span></div>';
    openModal(service?'แก้ไขบริการ':'เพิ่มบริการ',
      '<form id="service-form"><div class="admin-form">'+
      '<div class="field full"><label>ชื่อบริการ *</label><input name="name" required maxlength="120" value="'+esc(s.name||'')+'"></div>'+
      '<div class="field full"><label>รายละเอียด</label><textarea name="description">'+esc(s.description||'')+'</textarea></div>'+
      '<div class="field full"><label>รูปปกบริการ</label><div class="cover-upload-box"><div id="service-cover-preview" class="cover-preview">'+existingCover+'</div><div class="cover-upload-controls"><input id="service-cover-file" name="thumbnail" type="file" accept="image/png,image/jpeg,image/webp"><span class="helper">JPG, PNG หรือ WebP · ขนาดไม่เกิน 5 MB</span><span class="helper">แนะนำภาพแนวนอน 4:3 หรือ 16:9</span></div></div></div>'+
      '<div class="field"><label>ราคา (บาท)</label><input name="price" type="number" min="0" step="0.01" value="'+(Number(s.price_satang||0)/100)+'"></div>'+
      '<div class="field"><label>ระยะเวลาให้บริการ</label><div class="duration-input-row"><input name="durationValue" type="number" min="1" step="1" required value="'+durationParts.value+'"><select name="durationUnit"><option value="minutes" '+(durationParts.unit==='minutes'?'selected':'')+'>นาที</option><option value="hours" '+(durationParts.unit==='hours'?'selected':'')+'>ชั่วโมง</option><option value="days" '+(durationParts.unit==='days'?'selected':'')+'>วัน</option></select></div><span class="helper">ตัวอย่าง: 3 วัน = 4320 นาที</span></div>'+
      '<div class="field"><label><input name="isFree" type="checkbox" '+(s.is_free?'checked':'')+' style="width:auto"> บริการฟรี</label></div>'+
      '<div class="field"><label><input name="isActive" type="checkbox" '+(s.is_active!==0?'checked':'')+' style="width:auto"> เปิดใช้งาน</label></div>'+
      '</div></form>',
      '<button class="btn btn-soft" data-cancel>ยกเลิก</button><button class="btn btn-primary" data-save>บันทึกบริการ</button>',true);
    $('#modal-root [data-cancel]').onclick=closeModal;
    const fileInput=$('#service-cover-file');
    fileInput.onchange=()=>{
      const file=fileInput.files&&fileInput.files[0];if(!file)return;
      if(!['image/jpeg','image/png','image/webp'].includes(file.type)){toast('รองรับเฉพาะ JPG, PNG และ WebP','error');fileInput.value='';return}
      if(file.size>5*1024*1024){toast('รูปปกต้องมีขนาดไม่เกิน 5 MB','error');fileInput.value='';return}
      const url=URL.createObjectURL(file);
      $('#service-cover-preview').innerHTML='<img src="'+url+'" alt="ตัวอย่างรูปปก" class="cover-preview-image">';
    };
    $('#modal-root [data-save]').onclick=async()=>{
      const f=$('#service-form');if(!f.reportValidity())return;
      const fd=new FormData(f),button=$('#modal-root [data-save]');button.disabled=true;
      const body={name:fd.get('name'),description:fd.get('description'),priceSatang:Math.round(Number(fd.get('price')||0)*100),durationMinutes:Math.max(1,Math.round(Number(fd.get('durationValue')||10)*({minutes:1,hours:60,days:1440}[fd.get('durationUnit')||'minutes']||1))),isFree:fd.get('isFree')==='on',isActive:fd.get('isActive')==='on'};
      try{
        const saved=await api(service?'/api/admin/services/'+encodeURIComponent(service.id):'/api/admin/services',{method:service?'PUT':'POST',body:JSON.stringify(body)});
        const serviceId=service?service.id:saved.id;
        const image=fileInput.files&&fileInput.files[0];
        if(image){
          const upload=new FormData();upload.append('thumbnail',image,image.name);
          await api('/api/admin/services/'+encodeURIComponent(serviceId)+'/thumbnail',{method:'POST',body:upload});
        }
        toast(image?'บันทึกบริการและรูปปกแล้ว':'บันทึกบริการแล้ว');
        closeModal();adminPage('services');
      }catch(e){toast(e.message,'error');button.disabled=false}
    };
  }
  function sessionForm(){openModal('สร้างรอบให้บริการ','<form id="session-form"><div class="admin-form"><div class="field full"><label>ชื่อรอบ *</label><input name="title" required placeholder="เช่น รอบเย็นวันศุกร์"></div><div class="field"><label>วันและเวลาเริ่ม *</label><input type="datetime-local" name="startsAt" required></div><div class="field"><label>จำนวนคิวสูงสุด</label><input type="number" min="1" name="maxQueue" placeholder="ไม่จำกัด"></div><div class="field"><label>TikTok Username</label><input name="tiktokHandle" placeholder="@username"></div><div class="field"><label>ลิงก์ LIVE</label><input name="liveUrl" placeholder="https://www.tiktok.com/..."></div></div></form>','<button class="btn btn-soft" data-cancel>ยกเลิก</button><button class="btn btn-primary" data-save>สร้างรอบ</button>',true);$('#modal-root [data-cancel]').onclick=closeModal;$('#modal-root [data-save]').onclick=async()=>{const f=$('#session-form'),fd=new FormData(f);try{await api('/api/admin/sessions',{method:'POST',body:JSON.stringify({title:fd.get('title'),startsAt:new Date(fd.get('startsAt')).toISOString(),maxQueue:fd.get('maxQueue')?Number(fd.get('maxQueue')):null,tiktokHandle:fd.get('tiktokHandle'),liveUrl:fd.get('liveUrl')})});toast('สร้างรอบแล้ว');closeModal();adminPage('sessions')}catch(e){toast(e.message,'error')}}}
  async function start(){if(location.pathname==='/dashboard'||location.pathname==='/dashboard/'){dashboardLogin();try{const x=await api('/api/admin/me');if(x.authenticated)dashboard()}catch{}}else publicShell()}
  window.QOnlineAdminDeps={api:api,esc:esc,icon:icon,toast:toast,fmtDate:fmtDate,confirmModal:confirmModal,dashboardLogin:dashboardLogin};window.addEventListener('popstate',start);start();
})();
