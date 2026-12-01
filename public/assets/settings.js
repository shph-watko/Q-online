(function(){
  const deps=window.QOnlineAdminDeps||{};
  const api=deps.api,esc=deps.esc,icon=deps.icon,toast=deps.toast,fmtDate=deps.fmtDate,confirmModal=deps.confirmModal,dashboardLogin=deps.dashboardLogin;
  if(!api)return;
  window.QOnlineSettings={async render(root){
    const response=await api('/api/admin/settings');
    const cfg=response.settings||{},media=response.media||{},secret=response.secretStatus||{};
    let active='general';
    const tabs=[
      ['general','store','ตั้งค่าทั่วไป'],
      ['queue','list','ตั้งค่ารอบและคิว'],
      ['finance','wallet','ตั้งค่าการเงิน'],
      ['website','image','ตั้งค่าหน้าตาเว็บไซต์'],
      ['security','shield','ตั้งค่าความปลอดภัย']
    ];
    const schema={
      general:[
        ['text','store_name','ชื่อร้าน *'],['textarea','store_description','คำอธิบาย'],
        ['tel','contact_phone','เบอร์ติดต่อ'],['email','contact_email','อีเมล'],
        ['text','tiktok_username','TikTok Username'],['url','tiktok_url','ลิงก์ TikTok'],['url','line_oa_url','LINE OA'],
        ['upload','logo','โลโก้ร้าน'],['upload','favicon','Favicon']
      ],
      queue:[
        ['text','queue_prefix','รูปแบบเลขคิว / Prefix'],['number','queue_start_number','เริ่มต้นเลขคิว'],
        ['number','max_queue_per_session','จำกัดคิวต่อรอบ (0 = ไม่จำกัด)'],
        ['number','booking_advance_minutes','เวลาจองล่วงหน้าสูงสุด (นาที)'],
        ['number','booking_expiry_minutes','เวลาหมดอายุการจอง (นาที)'],
        ['number','avg_minutes_per_queue','เวลาเฉลี่ยต่อคิว (นาที)'],
        ['check','priority_queue_enabled','เปิด/ปิดคิวด่วน'],
        ['check','free_queue_enabled','เปิด/ปิดคิวฟรี'],
        ['check','manual_queue_enabled','อนุญาตเพิ่มคิวด้วยมือ'],
        ['check','require_payment_before_queue','ต้องชำระเงินก่อนเข้าคิว'],
        ['select','skip_queue_rule','เงื่อนไขการข้ามคิว',[['end','ย้ายไปท้ายแถว'],['hold','พักคิวไว้เรียกภายหลัง'],['cancel','ยกเลิกคิวเมื่อข้าม']]]
      ],
      finance:[
        ['text','payment_account_name','ชื่อบัญชีรับเงิน'],['text','payment_account_number','เลขบัญชีรับเงิน'],
        ['text','promptpay_msisdn','PromptPay ID / เบอร์พร้อมเพย์'],
        ['text','promptpay_ewallet_id','Wallet ID (E-Wallet ID 15 หลัก)'],
        ['hint','', 'กรอก PromptPay เบอร์โทร หรือ Wallet ID เพียงอย่างใดอย่างหนึ่ง'],
        ['number','qr_expiry_minutes','เวลาหมดอายุ QR (นาที)'],['number','payment_fee_percent','ค่าธรรมเนียม (%)'],
        ['check','verify_amount_enabled','ตรวจสอบยอดเงิน'],['check','verify_recipient_enabled','ตรวจสอบบัญชีผู้รับ'],
        ['check','verify_duplicate_enabled','ตรวจสอบสลิปซ้ำ'],['textarea','refund_policy','เงื่อนไขคืนเงิน']
      ],
      website:[
        ['color','primary_color','สีหลัก'],['color','secondary_color','สีรอง'],
        ['select','website_font','ฟอนต์',[['ibm-plex-sans-thai','IBM Plex Sans Thai'],['inter','Inter'],['prompt','Prompt']]],
        ['select','service_card_style','รูปแบบการ์ดบริการ',[['standard','มาตรฐาน'],['compact','กะทัดรัด'],['image-first','เน้นรูปภาพ']]],
        ['check','show_banner','แสดงภาพ Banner'],['check','dark_mode_enabled','เปิด Dark Mode'],
        ['check','show_hero_section','แสดงส่วน Hero'],['check','show_sessions_section','แสดงส่วนรอบให้บริการ'],
        ['check','show_how_section','แสดงส่วนวิธีใช้งาน'],['upload','banner','ภาพ Banner']
      ],
      security:[
        ['number','session_timeout_minutes','เวลา Session (นาที)'],
        ['number','max_login_attempts','จำกัดจำนวนครั้ง Login'],
        ['number','login_lockout_minutes','เวลาล็อกเมื่อ Login ผิด (นาที)'],
        ['select','file_access_mode','การเข้าถึงไฟล์',[['private-slips','สลิปเป็นส่วนตัว เฉพาะแอดมินเข้าถึง']]]
      ]
    };
    const safe=v=>esc(String(v??''));
    function field(d){
      const [type,key,label,opts]=d;
      if(type==='hint')return '<p class="settings-field-hint">'+label+'</p>';
      if(key==='promptpay_ewallet_id')return '<div class="field"><label>'+label+'</label><input data-setting="'+key+'" type="text" inputmode="numeric" autocomplete="off" maxlength="15" pattern="[0-9]{15}" value="'+safe(cfg[key]??'')+'" placeholder="ตัวเลข 15 หลัก"></div>';
      if(type==='check')return '<label class="setting-check"><input data-setting="'+key+'" type="checkbox" '+(String(cfg[key])==='1'?'checked':'')+'><span>'+label+'</span></label>';
      if(type==='textarea')return '<div class="field full"><label>'+label+'</label><textarea data-setting="'+key+'" rows="3">'+safe(cfg[key])+'</textarea></div>';
      if(type==='select')return '<div class="field"><label>'+label+'</label><select data-setting="'+key+'">'+opts.map(o=>'<option value="'+o[0]+'" '+(String(cfg[key])===o[0]?'selected':'')+'>'+o[1]+'</option>').join('')+'</select></div>';
      if(type==='upload')return '<div class="field full"><div class="setting-upload"><div class="setting-upload-preview" id="preview-'+key+'">'+(media[key]?'<img src="'+safe(media[key])+'" alt="">':'<span>'+icon('image')+'<small>ยังไม่มีไฟล์</small></span>')+'</div><div class="setting-upload-controls"><strong>'+label+'</strong><input type="file" data-upload="'+key+'" accept="'+(key==='favicon'?'image/png,image/jpeg,image/webp,image/x-icon':'image/png,image/jpeg,image/webp')+'">'+(key==='banner'&&media.banner?'<button type="button" class="btn btn-danger btn-delete-banner" data-delete-banner>'+icon('trash-2')+' ลบภาพ Banner</button>':'')+'<small>'+(key==='favicon'?'1':'5')+' MB</small></div></div></div>';
      return '<div class="field"><label>'+label+'</label><input data-setting="'+key+'" type="'+type+'" value="'+safe(cfg[key]??'')+'"></div>';
    }
    function panel(title,desc,body){return '<section class="panel settings-section"><div class="panel-head"><div><h3>'+title+'</h3><p class="muted tiny">'+desc+'</p></div></div>'+body+'</section>';}
    function saveForm(body){return '<form id="settings-save-form"><div class="settings-fields">'+body+'</div><div class="settings-actions"><button class="btn btn-primary" type="submit">'+icon('save')+' บันทึกการตั้งค่า</button></div></form>';}
    function tabBody(){
      const fields=(schema[active]||[]).map(field).join('');
      let body=panel(tabs.find(t=>t[0]===active)[2],'ตั้งค่าและบันทึกการทำงานของระบบ',saveForm(fields));

      if(active==='security'){
        body=panel('เปลี่ยนรหัสผ่านผู้ดูแล','กรอกรหัสปัจจุบันและรหัสใหม่ได้โดยตรง ไม่ต้องสร้าง Hash','<form id="change-password-form"><div class="settings-fields"><div class="field"><label>รหัสผ่านปัจจุบัน</label><input name="currentPassword" type="password" required></div><div class="field"><label>รหัสผ่านใหม่ (อย่างน้อย 8 ตัว)</label><input name="newPassword" type="password" minlength="8" required></div><div class="field"><label>ยืนยันรหัสผ่านใหม่</label><input name="confirmPassword" type="password" minlength="8" required></div></div><div class="settings-actions"><button class="btn btn-primary">เปลี่ยนรหัสผ่าน</button></div></form>')+body+
        panel('อุปกรณ์ที่เข้าสู่ระบบ','ตรวจสอบ Session ที่ยังใช้งานอยู่','<div class="panel-head"><h4>อุปกรณ์ที่ใช้งานอยู่</h4><button class="btn btn-soft" id="refresh-sessions">รีเฟรช</button></div><div id="settings-sessions-list" class="settings-list">กำลังโหลด...</div><button class="btn btn-soft" id="logout-all-devices">ออกจากระบบทุกอุปกรณ์</button>')+
        panel('ประวัติการเข้าสู่ระบบ','รายการเข้าสู่ระบบสำเร็จและไม่สำเร็จ','<div id="settings-login-history" class="settings-list">กำลังโหลด...</div>')
      }
      return body;
    }
    function render(){
      root.innerHTML='<div class="settings-page"><div class="settings-intro"><div><h3>ตั้งค่าระบบ</h3><p>จัดการข้อมูลร้าน รอบคิว การเงิน หน้าตาเว็บไซต์ และความปลอดภัย</p></div></div><div class="settings-tabs">'+tabs.map(t=>'<button type="button" class="settings-tab '+(active===t[0]?'active':'')+'" data-tab="'+t[0]+'">'+icon(t[1])+t[2]+'</button>').join('')+'</div><div class="settings-content">'+tabBody()+'</div></div>';
      root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{active=b.dataset.tab;render();});
      const form=root.querySelector('#settings-save-form');
      if(form)form.onsubmit=async e=>{
        e.preventDefault();const data={};
        form.querySelectorAll('[data-setting]').forEach(el=>data[el.dataset.setting]=el.type==='checkbox'?(el.checked?'1':'0'):el.value);
        const btn=form.querySelector('[type=submit]');btn.disabled=true;
        try{await api('/api/admin/settings',{method:'PUT',body:JSON.stringify(data)});Object.assign(cfg,data);toast('บันทึกการตั้งค่าแล้ว');render();}
        catch(error){toast(error.message,'error');btn.disabled=false;}
      };
      const pass=root.querySelector('#change-password-form');
      if(pass)pass.onsubmit=async e=>{
        e.preventDefault();const fd=new FormData(pass),btn=pass.querySelector('[type=submit]');btn.disabled=true;
        try{await api('/api/admin/settings/change-password',{method:'POST',body:JSON.stringify({currentPassword:fd.get('currentPassword'),newPassword:fd.get('newPassword'),confirmPassword:fd.get('confirmPassword')})});pass.reset();toast('เปลี่ยนรหัสผ่านแล้ว');}
        catch(error){toast(error.message,'error');}finally{btn.disabled=false;}
      };
      root.querySelectorAll('[data-upload]').forEach(el=>el.onchange=async()=>{
        const file=el.files[0];if(!file)return;const fd=new FormData();fd.append('file',file,file.name);
        try{const result=await api('/api/admin/settings/media/'+el.dataset.upload,{method:'POST',body:fd});media[el.dataset.upload]=result.url;toast('อัปโหลดรูปเรียบร้อย');render();}
        catch(error){toast(error.message,'error');}
      });
      root.querySelectorAll('[data-delete-banner]').forEach(button=>button.onclick=()=>confirmModal('ยืนยันลบภาพ Banner','',async()=>{
        try{
          await api('/api/admin/settings/media/banner',{method:'DELETE'});
          media.banner=null;cfg.banner_object_key='';
          toast('ลบสำเร็จ');render();
        }catch(error){toast(error.message,'error');}
      }));
      if(active==='security'){loadSessions();loadHistory();}
      root.querySelector('#refresh-sessions')?.addEventListener('click',loadSessions);
      root.querySelector('#logout-all-devices')?.addEventListener('click',()=>confirmModal('ออกจากระบบทุกอุปกรณ์','ทุก Session จะถูกยกเลิก รวมถึงอุปกรณ์นี้',async()=>{await api('/api/admin/settings/logout-all',{method:'POST',body:'{}'});dashboardLogin();}));
    }
    async function loadSessions(){
      const box=root.querySelector('#settings-sessions-list');if(!box)return;
      try{const d=await api('/api/admin/settings/sessions');box.innerHTML=(d.sessions||[]).map(x=>'<div class="settings-list-row"><div><strong>'+safe(x.user_agent||'อุปกรณ์ไม่ระบุ')+'</strong><small>สร้าง '+fmtDate(x.created_at)+' · ใช้ล่าสุด '+fmtDate(x.last_seen_at||x.created_at)+'</small>'+(x.current_session?'<span class="status info">อุปกรณ์นี้</span>':'')+'</div><button class="btn btn-soft" data-revoke="'+safe(x.id)+'">ออกจากระบบ</button></div>').join('')||'<div class="empty">ไม่มี Session</div>';box.querySelectorAll('[data-revoke]').forEach(b=>b.onclick=async()=>{try{await api('/api/admin/settings/sessions/'+encodeURIComponent(b.dataset.revoke),{method:'DELETE'});toast('ยกเลิก Session แล้ว');loadSessions();}catch(e){toast(e.message,'error');}});}
      catch(e){box.innerHTML='<div class="empty">'+safe(e.message)+'</div>';}
    }
    async function loadHistory(){
      const box=root.querySelector('#settings-login-history');if(!box)return;
      try{const d=await api('/api/admin/settings/login-history');box.innerHTML=(d.history||[]).map(x=>'<div class="settings-list-row"><div><strong>'+(x.succeeded?'เข้าสู่ระบบสำเร็จ':'เข้าสู่ระบบไม่สำเร็จ')+'</strong><small>'+fmtDate(x.attempted_at)+'</small></div><span class="status '+(x.succeeded?'ok':'wait')+'">'+(x.succeeded?'สำเร็จ':'ไม่สำเร็จ')+'</span></div>').join('')||'<div class="empty">ยังไม่มีประวัติ</div>';}
      catch(e){box.innerHTML='<div class="empty">'+safe(e.message)+'</div>';}
    }
    render();
  }};
})();