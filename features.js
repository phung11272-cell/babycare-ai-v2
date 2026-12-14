/* BabyCare AI – bộ tính năng mở rộng */
(()=>{
  const $=s=>document.querySelector(s);
  const APP_VERSION='5.2.0';
  const APP_BUILD_DATE='14/12/2026';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dateNow=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const ensure=()=>{
    data.health=data.health||[]; data.medicines=data.medicines||[]; data.milestones=data.milestones||[];
    data.memories=data.memories||[]; data.reminders=data.reminders||[]; data.family=data.family||[];
    data.water=data.water||[]; data.reactions=data.reactions||[];
  };
  ensure();
  const btn=(id,label,icon)=>'<button class="feature-tile" data-feature="'+id+'"><span>'+icon+'</span><b>'+label+'</b></button>';
  function open(){
    document.querySelectorAll('.nav-item').forEach(b=>b.classList.remove('active'));
    more.classList.add('active');
    $('#app').classList.add('hidden');$('#view').classList.remove('hidden');
    render();
  }
  const more=document.createElement('button');more.className='nav-item';more.dataset.tab='more';more.innerHTML='<span>✨</span><small>Tiện ích</small>';
  document.querySelector('.bottom-nav').append(more);more.onclick=open;
  function render(){
    ensure();
    const due=data.reminders.filter(x=>!x.done&&x.date>=dateNow()).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,4);
    $('#view').innerHTML='<h1>✨ Trung tâm BabyCare</h1><p class="feature-intro">Theo dõi sức khỏe, phát triển và lưu giữ hành trình của bé.</p>'+versionCard()+
      '<div class="feature-grid">'+btn('health','Sức khỏe','❤️')+btn('medicine','Thuốc & vitamin','💊')+btn('water','Nước uống','💧')+btn('milestones','Phát triển','🧠')+btn('leaps','Tuần khủng hoảng','🌦️')+btn('memory','Kỷ niệm','📸')+btn('family','Gia đình','👨‍👩‍👧')+btn('reminders','Nhắc nhở','🔔')+btn('ai','AI Care Center','🧠')+btn('report','Báo cáo tháng','📊')+btn('backup','Sao lưu dữ liệu','☁️')+'</div>'+
      '<section class="card form-card"><h2>🔔 Việc sắp tới</h2>'+(due.length?due.map(x=>'<div class="record"><div><b>'+esc(x.title)+'</b><small>'+esc(x.date)+' · '+esc(x.time||'')+'</small></div><button class="text-btn" data-done="'+x.id+'">Hoàn tất</button></div>').join(''):'<p class="muted">Chưa có nhắc nhở sắp tới.</p>')+'</section>'+
      '<section class="card form-card"><h2>🩺 Nhật ký sức khỏe gần đây</h2>'+recentHealth()+'</section>'+
      '<p class="muted feature-disclaimer">BabyCare lưu trữ dữ liệu trên thiết bị này. Hãy sao lưu định kỳ. Thông tin chỉ hỗ trợ theo dõi, không thay thế khám và tư vấn của nhân viên y tế.</p>';
    $('#checkAppVersion')?.addEventListener('click',checkAppVersion);
    $('#view').querySelectorAll('[data-feature]').forEach(b=>b.onclick=()=>section(b.dataset.feature));
    $('#view').querySelectorAll('[data-done]').forEach(b=>b.onclick=()=>{let r=data.reminders.find(x=>String(x.id)===b.dataset.done);if(r)r.done=true;save();render()});
  }
  function versionCard(){return '<section class="card bc38-version"><div class="bc38-version-top"><div><span class="eyebrow">PHIÊN BẢN ỨNG DỤNG</span><h2>BabyCare AI <b>'+APP_VERSION+'</b></h2><small>Bản cài đặt · '+APP_BUILD_DATE+'</small></div><span class="bc38-version-icon">✨</span></div><div id="appVersionStatus" class="bc38-version-status">Đang dùng phiên bản '+APP_VERSION+'. Nhấn kiểm tra để so sánh với bản mới nhất trên máy chủ.</div><button type="button" class="primary bc38-check" id="checkAppVersion">🔄 Kiểm tra cập nhật</button><p class="muted">Nếu có bản mới: đóng ứng dụng, mở lại và tải lại trang. Trên iPhone, kéo xuống để làm mới Safari hoặc đóng/mở lại ứng dụng đã thêm vào màn hình chính.</p></section>'}
  async function checkAppVersion(){
    const status=$('#appVersionStatus'),button=$('#checkAppVersion');if(!status)return;
    if(button){button.disabled=true;button.textContent='Đang kiểm tra...'}
    status.textContent='Đang kết nối máy chủ để kiểm tra phiên bản mới nhất...';
    try{
      const response=await fetch('/version.json?check='+Date.now(),{cache:'no-store'});
      if(!response.ok)throw Error('Máy chủ chưa trả về thông tin phiên bản.');
      const latest=await response.json(),remote=String(latest.version||'').trim();
      if(!remote)throw Error('Thông tin phiên bản không hợp lệ.');
      if(remote===APP_VERSION){
        status.innerHTML='✅ <b>Ứng dụng đã mới nhất</b> · Phiên bản '+esc(APP_VERSION)+(latest.buildDate?' · '+esc(latest.buildDate):'');
      }else{
        status.innerHTML='🆕 <b>Có phiên bản mới: '+esc(remote)+'</b><br>Thiết bị đang chạy '+esc(APP_VERSION)+'. Hãy đóng/mở lại ứng dụng và tải lại trang để nhận bản mới.';
      }
    }catch(error){status.textContent='Không kiểm tra được phiên bản: '+error.message+'. Hãy thử lại khi có Internet.'}
    finally{if(button){button.disabled=false;button.textContent='🔄 Kiểm tra lại'}}
  }
  function recentHealth(){const a=[...data.health].reverse().slice(0,5);return a.length?a.map(x=>'<div class="record"><div><b>'+esc(x.kind)+'</b><small>'+esc(x.date)+' · '+esc(x.note||'')+'</small></div><span class="badge">'+esc(x.value||'Đã lưu')+'</span></div>').join(''):'<p class="muted">Chưa có bản ghi sức khỏe.</p>'}
  function section(type){
    const titles={health:'❤️ Sức khỏe',medicine:'💊 Thuốc & vitamin',water:'💧 Nước uống',milestones:'🧠 Phát triển',leaps:'🌦️ Tuần khủng hoảng',memory:'📸 Nhật ký trưởng thành',family:'👨‍👩‍👧 Gia đình',reminders:'🔔 Nhắc nhở',report:'📊 Báo cáo sức khỏe tháng',backup:'☁️ Sao lưu & chuyển dữ liệu',ai:'🧠 AI Care Center'};
    let html='<button class="text-btn" id="backFeatures">← Trung tâm tiện ích</button><h1>'+titles[type]+'</h1>';
    if(type==='health')html+=healthForm()+healthList();
    if(type==='medicine')html+=medicineForm()+medicineList();
    if(type==='water')html+=waterForm()+waterList();
    if(type==='milestones')html+=milestoneList();
    if(type==='leaps')html+=leapWeeksHtml();
    if(type==='memory')html+=memoryForm()+memoryList();
    if(type==='family')html+=familyForm()+familyList();
    if(type==='reminders')html+=reminderForm()+reminderList();
    if(type==='report')html+=reportHtml();
    if(type==='ai')html+=aiCareCenterHtml();
    if(type==='backup')html+=backupHtml();
    $('#view').innerHTML=html;$('#backFeatures').onclick=render;
    $('#healthForm')?.addEventListener('submit',saveHealth);
    $('#medicineForm')?.addEventListener('submit',saveMedicine);
    $('#waterForm')?.addEventListener('submit',saveWater);
    $('#memoryForm')?.addEventListener('submit',saveMemory);
    $('#familyForm')?.addEventListener('submit',saveFamily);
    $('#reminderForm')?.addEventListener('submit',saveReminder);
    $('#printReport')?.addEventListener('click',()=>window.print());
    initQuickDiary();
     $('#view').querySelectorAll('[data-care-prompt]').forEach(b=>b.onclick=()=>window.babycareAskAI?.(b.dataset.carePrompt));
    $('#careOpenChat')?.addEventListener('click',()=>document.querySelector('#chatFab')?.click());
    $('#exportReportCsv')?.addEventListener('click',exportReportCsv);
    $('#exportData')?.addEventListener('click',exportData);
    $('#makeSyncKey')?.addEventListener('click',makeSyncKey);
    $('#saveSyncKey')?.addEventListener('click',saveSyncKey);
    $('#pullSync')?.addEventListener('click',pullCloud);
    $('#pushSync')?.addEventListener('click',pushCloud);
    $('#createPairCode')?.addEventListener('click',createPairCode);
    $('#joinPairCode')?.addEventListener('click',joinPairCode);
    $('#importData')?.addEventListener('change',importData);
    $('#view').querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>removeItem(type,b.dataset.delete));
    $('#view').querySelectorAll('[data-milestone]').forEach(b=>b.onchange=()=>{let id=b.dataset.milestone;if(b.checked){if(!data.milestones.some(x=>x.id===id))data.milestones.push({id,done:true,date:dateNow()})}else data.milestones=data.milestones.filter(x=>x.id!==id);save();});
  }
  // BabyCare AI 5.2 — nhập nhanh/đọc giọng nói, luôn xác nhận trước khi lưu.
  function quickDiaryHtml(){
    return '<section class="card form-card bc52-quick"><span class="eyebrow">BABYCARE AI · 5.2</span><h2>⚡ Ghi nhật ký thông minh</h2><p class="muted">Nhập hoặc đọc một câu tự nhiên. Ứng dụng nhận diện loại ghi nhận và tạo bản xem trước; chỉ lưu khi gia đình xác nhận.</p><form id="bc52QuickForm"><textarea id="bc52QuickText" rows="3" placeholder="Ví dụ: Bé uống 120 ml sữa lúc 8 giờ 30&#10;Bé ngủ từ 9 giờ đến 10 giờ 15&#10;Bé ăn cháo bí đỏ 80 ml lúc 11 giờ"></textarea><div class="bc52-quick-actions"><button type="button" class="secondary" id="bc52Voice">🎙️ Đọc bằng giọng nói</button><button type="submit" class="primary">Phân tích ghi chú</button></div><small id="bc52VoiceStatus" class="muted">Giọng nói tùy thuộc trình duyệt; nếu không hỗ trợ, bạn vẫn có thể nhập văn bản.</small></form><div id="bc52Preview"></div></section>';
  }
  function bc52LocalDateTime(date,time){return (date||dateNow())+'T'+(time||new Date().toTimeString().slice(0,5))}
  function bc52Analyze(text){
    const s=String(text||'').trim(),lower=s.toLowerCase();
    let type='health';
    if (/(ngủ|ngủ dậy|thức dậy|giấc ngủ)/.test(lower)) type='sleep';
    else if (/(ăn dặm|ăn cháo|ăn bột|bữa ăn|ăn trái cây|ăn rau)/.test(lower)) type='meal';
    else if (/(uống sữa|bú|sữa mẹ|sữa công thức|ml sữa)/.test(lower)) type='feeding';
    const nums=[...s.matchAll(/(\d+(?:[.,]\d+)?)\s*(ml|g|gram|kg|giờ|phút|p)?/gi)] ;
    let amount='';
    if(type==='feeding'||type==='meal'){const m=nums.find(x=>/^(ml|g|gram)$/i.test(x[2]||''));if(m)amount=m[1].replace(',','.')}
    const times=[...s.matchAll(/(?:lúc\s*)?(\d{1,2})(?:[:h giờ]\s*(\d{1,2}))?/gi)].map(m=>({h:+m[1],m:m[2]?+m[2]:0})).filter(x=>x.h<=23&&x.m<=59);
    const dm=s.match(/(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{4}))?/);let date=dateNow();
    if(dm){const y=+(dm[3]||new Date().getFullYear());date=y+'-'+String(+dm[2]).padStart(2,'0')+'-'+String(+dm[1]).padStart(2,'0')}
    const fmt=x=>String(x.h).padStart(2,'0')+':'+String(x.m).padStart(2,'0');
    const detail=s.replace(/(bé|con|em bé)?\s*(ăn dặm|ăn cháo|ăn bột|ăn|uống sữa|bú|ngủ|ngủ từ|ngủ lúc|sốt|ho|sổ mũi)/ig,'').trim().slice(0,100)||s;
    return {type,date,time:times.length?fmt(times[0]):new Date().toTimeString().slice(0,5),endTime:times.length>1?fmt(times[1]):'',amount,detail,original:s};
  }
  function bc52Preview(p){
    const host=$('#bc52Preview');if(!host)return;
    const labels={feeding:'🍼 Sữa',sleep:'🌙 Giấc ngủ',meal:'🥣 Ăn dặm',health:'🩺 Sức khỏe'};
    host.innerHTML='<div class="bc52-preview"><b>🔍 Kiểm tra trước khi lưu</b><div class="field"><label>Loại ghi nhận</label><select id="bc52Type">'+Object.entries(labels).map(([k,v])=>'<option value="'+k+'" '+(p.type===k?'selected':'')+'>'+v+'</option>').join('')+'</select></div><div class="row"><div class="field"><label>Ngày</label><input id="bc52Date" type="date" value="'+esc(p.date)+'"></div><div class="field"><label>Giờ</label><input id="bc52Time" type="time" value="'+esc(p.time)+'"></div></div><div class="field"><label>Lượng (ml / gram nếu có)</label><input id="bc52Amount" inputmode="decimal" value="'+esc(p.amount)+'" placeholder="Không bắt buộc"></div><div class="field"><label>Nội dung / món ăn / triệu chứng</label><textarea id="bc52Detail" rows="2">'+esc(p.detail)+'</textarea></div><div id="bc52EndWrap" class="field" '+(p.type==='sleep'?'':'hidden')+'><label>Giờ thức dậy (nếu có)</label><input id="bc52EndTime" type="time" value="'+esc(p.endTime)+'"></div><div class="bc52-quick-actions"><button type="button" class="primary" id="bc52Confirm">✓ Xác nhận và lưu</button><button type="button" class="secondary" id="bc52Cancel">Hủy</button></div><small class="muted">Hãy kiểm tra ngày, giờ và số lượng. Ứng dụng không tự lưu khi chưa xác nhận.</small></div>';
    host.querySelector('#bc52Type').onchange=e=>host.querySelector('#bc52EndWrap').hidden=e.target.value!=='sleep';
    host.querySelector('#bc52Cancel').onclick=()=>{host.innerHTML=''};
    host.querySelector('#bc52Confirm').onclick=()=>{
      const type=$('#bc52Type').value,date=$('#bc52Date').value||dateNow(),time=$('#bc52Time').value||'',amount=$('#bc52Amount').value.trim(),detail=$('#bc52Detail').value.trim();
      if((type==='feeding'||type==='meal')&&amount&&(!Number.isFinite(Number(amount))||Number(amount)<=0)){toast('Lượng nhập phải là số lớn hơn 0');return}
      if(type==='feeding'||type==='meal'){
        const x={id:Date.now(),type,title:type==='feeding'?'Uống sữa':(detail||'Bữa ăn'),date,time,note:''};
        if(type==='feeding'){x.amount=Number(amount)||0;x.value=x.amount?x.amount+' ml':'Chưa nhập lượng'}
        else{x.food=detail||'Bữa ăn';x.amount=amount;x.value=amount||'Đã ăn'}
        data.entries.push(x);
      }else if(type==='sleep'){
        const start=bc52LocalDateTime(date,time),endTime=$('#bc52EndTime')?.value||'',end=endTime?bc52LocalDateTime(date,endTime):'';
        const a=new Date(start),b=end?new Date(end):null;if(b&&b<=a){toast('Giờ thức dậy phải sau giờ bắt đầu ngủ');return}
        const x={id:Date.now(),type:'sleep',title:'Giấc ngủ',date,time,start:a.toISOString(),note:detail};
        if(b){x.end=b.toISOString();x.duration=(b-a)/60000;x.value=Math.floor(x.duration/60)+' giờ '+Math.round(x.duration%60)+' phút'}else x.value='Đang ngủ · nhập giờ thức dậy sau';
        data.entries.push(x);
      }else{data.health=data.health||[];data.health.push({id:Date.now(),kind:'Ghi nhanh',value:'',date,time,severity:'',symptoms:detail,note:'Được tạo từ Ghi nhật ký thông minh'})}
      save();if(typeof refresh==='function')refresh();host.innerHTML='<div class="bc52-saved">✅ Đã lưu vào nhật ký. Bạn có thể sửa hoặc xóa trong mục Theo dõi.</div>';toast('Đã lưu nhật ký!');
    };
  }
  function initQuickDiary(){
    $('#bc52QuickForm')?.addEventListener('submit',e=>{e.preventDefault();const t=$('#bc52QuickText').value.trim();if(!t){toast('Hãy nhập nội dung trước');return}bc52Preview(bc52Analyze(t))});
    $('#bc52Voice')?.addEventListener('click',()=>{
      const SR=window.SpeechRecognition||window.webkitSpeechRecognition,status=$('#bc52VoiceStatus');
      if(!SR){status.textContent='Trình duyệt này chưa hỗ trợ nhận diện giọng nói. Hãy nhập nội dung bằng bàn phím.';return}
      const rec=new SR();rec.lang='vi-VN';rec.interimResults=false;rec.maxAlternatives=1;status.textContent='Đang nghe… Hãy nói nội dung nhật ký.';
      rec.onresult=e=>{$('#bc52QuickText').value=e.results[0][0].transcript;status.textContent='Đã nhận giọng nói. Nhấn “Phân tích ghi chú” để kiểm tra.'};
      rec.onerror=e=>{status.textContent='Không nhận được giọng nói ('+e.error+'). Bạn có thể nhập văn bản.'};
      rec.onend=()=>{if(status.textContent.startsWith('Đang nghe'))status.textContent='Đã dừng nghe. Bạn có thể thử lại hoặc nhập văn bản.'};
      try{rec.start()}catch(_){status.textContent='Không thể bật micro. Hãy kiểm tra quyền micro của trình duyệt.'}
    });
  }
  function aiCareCenterHtml(){
    const now=dateNow(),todayRows=(data.entries||[]).filter(x=>x.date===now);
    const range=(n)=>{const d=new Date();d.setDate(d.getDate()-n+1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
    const since7=range(7),since30=range(30),rows=data.entries||[];
    const recent=rows.filter(x=>x.date>=since7&&x.date<=now),month=rows.filter(x=>x.date>=since30&&x.date<=now);
    const sum=(a,fn)=>a.reduce((s,x)=>s+(Number(fn(x))||0),0);
    const milk7=sum(recent.filter(x=>x.type==='feeding'),x=>x.amount),sleep7=sum(recent.filter(x=>x.type==='sleep'),x=>x.duration)/60;
    const meals7=recent.filter(x=>x.type==='meal').length,days7=new Set(recent.map(x=>x.date)).size;
    const health=(data.health||[]).filter(x=>x.date>=since30).length,growth=month.filter(x=>x.type==='growth').length;
    const prompts=[
      ['🌞 Phân tích hôm nay','Phân tích nhật ký hôm nay từ todaySummary trong dữ liệu. Nêu rõ số liệu đã ghi về sữa, số lần bú, giấc ngủ, ăn dặm, nước/chất lỏng và sức khỏe nếu có. Chỉ ra dữ liệu chưa ghi; không suy diễn ngày trống, không tự đặt mục tiêu y khoa hoặc chẩn đoán.'],
      ['📅 Tổng kết 7 ngày','Tổng kết 7 ngày gần nhất dựa trên daily và recentEntries. So sánh theo ngày có ghi nhận, lượng sữa, giấc ngủ, số bữa ăn, nước nếu có; nêu xu hướng và giới hạn dữ liệu.'],
      ['📊 Báo cáo 30 ngày','Lập báo cáo 30 ngày gần nhất: sữa, ngủ, ăn dặm, tăng trưởng, sức khỏe, thuốc và tiêm chủng nếu có dữ liệu. Chỉ ra thay đổi có bằng chứng, các khoảng thiếu dữ liệu và câu hỏi nên chuẩn bị khi khám.'],
      ['💗 Điều cần lưu ý','Rà soát nhật ký sức khỏe, thuốc và các ghi nhận gần đây. Nêu điều gia đình nên theo dõi hoặc trao đổi với bác sĩ; không chẩn đoán, không đề xuất tự đổi liều thuốc.'],
      ['🍼 Gợi ý ghi nhật ký','Dựa vào dữ liệu hiện có, đề xuất những thông tin gia đình nên ghi thêm để báo cáo chăm sóc bé đầy đủ hơn. Không xem ngày không có ghi nhận là ngày bé không được chăm sóc.']
    ];
    return quickDiaryHtml()+'<section class="card form-card bc50-hero"><span class="eyebrow">BABYCARE AI · 5.0</span><h2>🧠 Trung tâm phân tích chăm sóc bé</h2><p class="muted">Tổng hợp nhật ký đã lưu để gia đình xem nhanh và đặt câu hỏi cho AI. AI chỉ phân tích dữ liệu được ghi nhận, không thay thế bác sĩ.</p><div class="bc50-grid"><div><small>Sữa đã ghi · 7 ngày</small><b>'+Math.round(milk7).toLocaleString('vi-VN')+' ml</b></div><div><small>Ngủ đã ghi · 7 ngày</small><b>'+sleep7.toFixed(1)+' giờ</b></div><div><small>Bữa ăn · 7 ngày</small><b>'+meals7+' lượt</b></div><div><small>Ngày có nhật ký · 7 ngày</small><b>'+days7+'/7 ngày</b></div><div><small>Ghi nhận sức khỏe · 30 ngày</small><b>'+health+' lượt</b></div><div><small>Lần đo tăng trưởng · 30 ngày</small><b>'+growth+' lượt</b></div></div><p class="bc50-note">Các số liệu là tổng ghi nhận trong ứng dụng, không phải đánh giá đủ/thiếu so với nhu cầu y khoa. Ngày trống không được tính là bé không ăn, không ngủ hoặc không được chăm sóc.</p></section><section class="card form-card"><h2>✨ Báo cáo thông minh</h2><p class="muted">Chọn một nội dung để BabyCare AI đọc nhật ký và phân tích.</p><div class="bc50-actions">'+prompts.map(([label,p])=>'<button type="button" class="secondary" data-care-prompt="'+esc(p)+'">'+label+'</button>').join('')+'</div></section><section class="card form-card"><h2>📌 Nhật ký hôm nay</h2><div class="bc50-grid"><div><small>Sữa</small><b>'+Math.round(sum(todayRows.filter(x=>x.type==='feeding'),x=>x.amount))+' ml</b></div><div><small>Lần bú</small><b>'+todayRows.filter(x=>x.type==='feeding').length+'</b></div><div><small>Giấc ngủ</small><b>'+todayRows.filter(x=>x.type==='sleep').length+'</b></div><div><small>Bữa ăn</small><b>'+todayRows.filter(x=>x.type==='meal').length+'</b></div></div><p class="muted">Mở chat AI để hỏi thêm về nhật ký, chăm sóc, dinh dưỡng hoặc chuẩn bị câu hỏi khi đi khám.</p><button type="button" class="primary" id="careOpenChat">💬 Trò chuyện với BabyCare AI</button></section>'+aiWatchHtml();
  }
  function aiWatchHtml(){
    const today=dateNow(),soon=new Date();soon.setDate(soon.getDate()+3);
    const soonKey=soon.getFullYear()+'-'+String(soon.getMonth()+1).padStart(2,'0')+'-'+String(soon.getDate()).padStart(2,'0');
    const reminders=(data.reminders||[]).filter(x=>!x.done&&x.date&&x.date<=soonKey).sort((a,b)=>(a.date||'').localeCompare(b.date||'')).slice(0,5);
    const severe=(data.health||[]).filter(x=>x.severity==='Nặng').sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,3);
    const badEntries=(data.entries||[]).filter(x=>{
      if(x.type==='feeding')return x.amount!==''&&x.amount!=null&&(!Number.isFinite(Number(x.amount))||Number(x.amount)<=0);
      if(x.type==='sleep')return x.duration!==''&&x.duration!=null&&(!Number.isFinite(Number(x.duration))||Number(x.duration)<=0);
      if(x.type==='growth')return (x.weight!==''&&x.weight!=null&&Number(x.weight)<=0)||(x.height!==''&&x.height!=null&&Number(x.height)<=0)||(x.head!==''&&x.head!=null&&Number(x.head)<=0);
      return false;
    }).slice(-5);
    const recentDays=new Set((data.entries||[]).filter(x=>x.date>=(()=>{const d=new Date();d.setDate(d.getDate()-6);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})()&&x.date<=today).map(x=>x.date)).size;
    const cards=[];
    if(reminders.length)cards.push('<div class="bc51-watch-item"><b>🔔 Nhắc nhở đến hạn / sắp đến hạn</b><small>'+reminders.map(x=>esc(x.title)+' · '+esc(x.date)+(x.date<today?' · Quá hạn':'')).join('<br>')+'</small><button class="text-btn" data-care-prompt="Kiểm tra danh sách upcomingReminders trong dữ liệu BabyCare. Hãy tóm tắt nhắc nhở quá hạn và trong 3 ngày tới, sắp xếp theo ngày. Không tự đánh dấu hoàn tất.">Xem cùng AI</button></div>');
    if(severe.length)cards.push('<div class="bc51-watch-item warning"><b>🩺 Có ghi nhận gia đình tự đánh dấu mức độ nặng</b><small>'+severe.map(x=>esc(x.date)+' · '+esc(x.kind||'Sức khỏe')+' · '+esc(x.symptoms||x.value||x.note||'Không có mô tả')).join('<br>')+'</small><p>Đây là mức độ do gia đình nhập, không phải kết luận của ứng dụng. Nếu tình trạng đang diễn ra hoặc gia đình lo lắng, hãy liên hệ nhân viên y tế/cơ sở y tế.</p><button class="text-btn" data-care-prompt="Trong nhật ký sức khỏe có mục do gia đình tự đánh dấu mức độ Nặng. Hãy giúp tôi tóm tắt đúng nội dung và thời điểm đã ghi để trao đổi với nhân viên y tế. Không chẩn đoán.">Tóm tắt để trao đổi bác sĩ</button></div>');
    if(badEntries.length)cards.push('<div class="bc51-watch-item"><b>✏️ Kiểm tra lại một số số liệu</b><small>'+badEntries.map(x=>esc(x.date)+' · '+esc(x.type)+' · '+esc(x.title||'Bản ghi có giá trị rỗng/không hợp lệ')).join('<br>')+'</small><p>Ứng dụng chỉ phát hiện giá trị 0 hoặc không hợp lệ để gia đình kiểm tra, không kết luận tình trạng sức khỏe.</p><button class="text-btn" data-care-prompt="Hãy liệt kê các bản ghi có số lượng hoặc thời lượng bằng 0/không hợp lệ trong recentEntries và gợi ý cách kiểm tra lại. Không tự sửa dữ liệu.">Kiểm tra bản ghi</button></div>');
    if(recentDays<3)cards.push('<div class="bc51-watch-item"><b>📝 Nhật ký 7 ngày chưa nhiều dữ liệu</b><small>Có ghi nhận ở '+recentDays+'/7 ngày gần nhất. Đây chỉ là thống kê mức độ sử dụng ứng dụng.</small><p>Ngày không có dữ liệu không có nghĩa là bé không được chăm sóc.</p></div>');
    if(!cards.length)cards.push('<div class="bc51-watch-empty">🌷 Chưa có nhắc nhở gần hạn hoặc mục cần kiểm tra theo các quy tắc nhật ký hiện tại. Điều này không thay thế việc theo dõi bé và lịch khám định kỳ.</div>');
    return '<section class="card form-card bc51-watch"><span class="eyebrow">THEO DÕI CHỦ ĐỘNG</span><h2>🔎 Điều cần chú ý</h2><p class="muted">Ứng dụng rà soát lịch nhắc, mức độ sức khỏe do gia đình nhập và lỗi số liệu. Không tự chẩn đoán hay đánh giá bé có bệnh.</p>'+cards.join('')+'</section>';
  }
  function healthForm(){return '<form id="healthForm" class="card form-card"><h2>🩺 Nhật ký sức khỏe của bé</h2><p class="muted">Ghi lại diễn biến để gia đình dễ theo dõi và cung cấp thông tin khi đi khám.</p><div class="field"><label>Loại ghi nhận</label><select name="kind"><option>Nhiệt độ</option><option>Triệu chứng</option><option>Khám bệnh</option><option>Kết quả xét nghiệm</option><option>Dị ứng / phản ứng</option><option>Ăn uống / bú</option><option>Đi ngoài / tiêu hóa</option><option>Khác</option></select></div><div class="row"><div class="field"><label>Giá trị / kết quả</label><input name="value" placeholder="Ví dụ: 37.5 °C, 8 kg..."></div><div class="field"><label>Ngày ghi nhận</label><input name="date" type="date" value="'+dateNow()+'"></div></div><div class="row"><div class="field"><label>Giờ ghi nhận</label><input name="time" type="time" value="'+new Date().toTimeString().slice(0,5)+'"></div><div class="field"><label>Mức độ (tự đánh giá)</label><select name="severity"><option value="">Chưa xác định</option><option>Nhẹ</option><option>Vừa</option><option>Nặng</option></select></div></div><div class="field"><label>Biểu hiện / triệu chứng</label><textarea name="symptoms" rows="2" placeholder="Ví dụ: ho, sổ mũi, phát ban, bú ít..."></textarea></div><div class="field"><label>Ghi chú / hướng dẫn của bác sĩ</label><textarea name="note" rows="3" placeholder="Thời điểm bắt đầu, diễn biến, đã đi khám hay chưa..."></textarea></div><button class="primary">Lưu nhật ký sức khỏe</button></form>'}
  function healthList(){return '<section class="card form-card"><h2>📚 Lịch sử sức khỏe</h2>'+(data.health.length?[...data.health].reverse().map(x=>'<div class="record"><div><b>'+esc(x.kind)+' · '+esc(x.value||'Đã ghi nhận')+'</b><small>'+esc(x.date)+' '+esc(x.time||'')+(x.severity?' · Mức độ: '+esc(x.severity):'')+(x.symptoms?' · '+esc(x.symptoms):'')+'<br>'+esc(x.note||'')+'</small></div><button class="text-btn" data-delete="'+x.id+'">Xóa</button></div>').join(''):'<p class="muted">Chưa có dữ liệu.</p>')+'</section><p class="muted">Nhật ký giúp lưu diễn biến, không tự kết luận bệnh hoặc thay thế tư vấn y tế. Nếu bé có biểu hiện nghiêm trọng hoặc bố mẹ lo lắng, hãy liên hệ cơ sở y tế.</p>'}
  function saveHealth(e){e.preventDefault();let f=new FormData(e.target);data.health.push({id:Date.now(),kind:f.get('kind'),value:f.get('value')||'',date:f.get('date')||dateNow(),time:f.get('time')||'',severity:f.get('severity')||'',symptoms:f.get('symptoms')||'',note:f.get('note')||''});save();section('health');toast('Đã lưu nhật ký sức khỏe.');}
  function medicineForm(){return '<form id="medicineForm" class="card form-card"><h2>Thêm thuốc / vitamin theo hướng dẫn</h2><div class="field"><label>Tên thuốc / vitamin</label><input name="name" required></div><div class="row"><div class="field"><label>Liều theo đơn (ghi nguyên văn)</label><input name="dose" placeholder="Theo đơn bác sĩ"></div><div class="field"><label>Giờ nhắc</label><input name="time" type="time"></div></div><div class="row"><div class="field"><label>Bắt đầu</label><input name="start" type="date" value="'+dateNow()+'"></div><div class="field"><label>Kết thúc</label><input name="end" type="date"></div></div><div class="field"><label>Ghi chú / người kê đơn</label><input name="note"></div><button class="primary">Lưu lịch thuốc</button><p class="muted">Không tự chọn liều hoặc thay đổi thuốc. Nhập đúng nội dung trên đơn và xác nhận với bác sĩ/dược sĩ.</p></form>'}
  function medicineList(){return '<section class="card form-card"><h2>Danh sách thuốc đã lưu</h2>'+(data.medicines.length?[...data.medicines].reverse().map(x=>'<div class="record"><div><b>'+esc(x.name)+'</b><small>'+esc(x.dose)+' · '+esc(x.time)+' · '+esc(x.start)+' → '+esc(x.end||'')+'<br>'+esc(x.note||'')+'</small></div><button class="text-btn" data-delete="'+x.id+'">Xóa</button></div>').join(''):'<p class="muted">Chưa có thuốc/vitamin.</p>')+'</section>'}
  function saveMedicine(e){e.preventDefault();let f=new FormData(e.target);data.medicines.push({id:Date.now(),name:f.get('name'),dose:f.get('dose'),time:f.get('time'),start:f.get('start'),end:f.get('end'),note:f.get('note')});save();section('medicine');}
  function waterForm(){return '<form id="waterForm" class="card form-card"><h2>Ghi nhận nước / chất lỏng</h2><div class="row"><div class="field"><label>Lượng (ml)</label><input name="amount" type="number" min="1" required></div><div class="field"><label>Thời gian</label><input name="time" type="time"></div></div><div class="field"><label>Loại</label><select name="kind"><option>Nước lọc</option><option>Sữa mẹ</option><option>Sữa công thức</option><option>Khác</option></select></div><button class="primary">Lưu lượng uống</button><p class="muted">Sữa mẹ/sữa công thức và nước được thống kê riêng; không ép trẻ uống nước. Trẻ dưới 6 tháng thường không cần bổ sung nước nếu được bú đủ, trừ chỉ định y tế.</p></form>'}
  function waterList(){let a=data.water.filter(x=>x.date===dateNow()),sum=a.reduce((s,x)=>s+(+x.amount||0),0);return '<section class="card form-card"><h2>Hôm nay: '+sum+' ml</h2>'+(a.length?a.map(x=>'<div class="record"><div><b>'+esc(x.kind)+'</b><small>'+esc(x.date)+' · '+esc(x.time||'')+'</small></div><span class="badge">'+x.amount+' ml</span><button type="button" class="text-btn" data-water-edit="'+x.id+'">Sửa</button></div>').join(''):'<p class="muted">Chưa ghi nhận hôm nay.</p>')+'</section>'}
  function saveWater(e){e.preventDefault();let f=new FormData(e.target),id=e.target.dataset.editId,rec=id?data.water.find(x=>String(x.id)===id):null;if(!rec){rec={id:Date.now()};data.water.push(rec)}rec.amount=+f.get('amount');rec.time=f.get('time');rec.kind=f.get('kind');rec.date=f.get('date')||dateNow();save();section('water');}
  const milestonesByAge=[
    [2,'Nhìn mặt người chăm sóc; phản ứng với âm thanh; cử động tay chân khi nằm ngửa.'],
    [4,'Giữ đầu vững hơn; đưa tay lên miệng; cười và tương tác với người thân.'],
    [6,'Lẫy hoặc xoay người; với lấy đồ vật; bập bẹ âm thanh.'],
    [9,'Ngồi vững hơn; chuyền đồ vật giữa hai tay; phản ứng khi gọi tên.'],
    [12,'Đứng vịn hoặc bước khi được hỗ trợ; dùng cử chỉ; hiểu một số từ quen thuộc.'],
    [18,'Đi độc lập; chỉ vào vật muốn; bắt chước hoạt động đơn giản.'],
    [24,'Chạy/leo phù hợp; ghép hai từ; chơi giả vờ đơn giản.'],
    [36,'Nói câu dài hơn; chơi cùng trẻ khác; tự làm một số việc đơn giản.']
  ];
  function milestoneList(){let m=typeof ageMonths==='function'?ageMonths():0;return '<div class="card form-card"><h2>Cột mốc tham khảo theo tuổi</h2><p class="muted">Đây là danh sách quan sát, không phải bài kiểm tra hay công cụ chẩn đoán. Trẻ phát triển với tốc độ khác nhau. Nếu mất kỹ năng đã có hoặc bố mẹ lo lắng, hãy trao đổi với bác sĩ.</p>'+milestonesByAge.map(([age,desc],i)=>{let id='ms-'+age,done=data.milestones.some(x=>x.id===id);return '<label class="milestone-row"><input type="checkbox" data-milestone="'+id+'" '+(done?'checked':'')+'><span><b>'+age+' tháng</b><small>'+desc+'</small></span></label>'}).join('')+'<p class="muted">Đã đánh dấu '+data.milestones.length+' mốc.</p></div><div class="card form-card"><h2>Hoạt động gợi ý</h2><ul class="muted"><li>Đọc sách tranh, trò chuyện và hát cùng bé mỗi ngày.</li><li>Cho bé chơi trên sàn an toàn, có người lớn quan sát.</li><li>Chọn đồ chơi phù hợp tuổi, kích thước lớn, không có chi tiết dễ hóc.</li><li>Hạn chế màn hình; ưu tiên tương tác trực tiếp.</li></ul></div>'}
  const leapStages=[
    [5,'Thế giới của những cảm giác','Bé có thể nhạy hơn với âm thanh, ánh sáng và cảm giác; thích được ôm ấp, vỗ về.','Môi trường yên tĩnh, tiếp xúc gần phù hợp, trò chuyện nhẹ nhàng.'],
    [8,'Thế giới của những khuôn mẫu','Bé có thể chú ý lặp lại chuyển động và âm thanh; bắt đầu khám phá tay chân.','Cho bé nhìn đồ vật tương phản, đồ chơi an toàn và thời gian nằm chơi có giám sát.'],
    [12,'Thế giới của những chuyển động','Bé có thể quan sát chuyển động, thay đổi tư thế và phối hợp tay mắt nhiều hơn.','Đặt đồ chơi an toàn trong tầm với; luôn quan sát khi bé nằm chơi.'],
    [19,'Thế giới của các sự kiện','Bé có thể quan tâm hơn đến chuỗi hành động, nguyên nhân – kết quả và trò chơi lặp lại.','Chơi ú òa, trò chơi đơn giản có lặp lại; phản hồi khi bé giao tiếp.'],
    [26,'Thế giới của các mối quan hệ','Bé có thể chú ý khoảng cách, vị trí và quan hệ giữa đồ vật.','Cho bé khám phá đồ vật an toàn, gọi tên vị trí và chơi cùng người chăm sóc.'],
    [37,'Thế giới của các phạm trù','Bé có thể bắt đầu nhận ra điểm giống và khác giữa đồ vật, hình dạng hoặc nhóm quen thuộc.','Gọi tên đồ vật, phân loại đơn giản qua trò chơi phù hợp tuổi.'],
    [46,'Thế giới của các chuỗi','Bé có thể thích các bước quen thuộc trong sinh hoạt và hoạt động có trình tự.','Cho bé tham gia việc đơn giản, nói trước các bước trong sinh hoạt.'],
    [55,'Thế giới của các chương trình','Bé có thể thử tự thực hiện các bước và muốn chủ động hơn.','Tạo cơ hội tự làm trong môi trường an toàn, hỗ trợ khi bé cần.'],
    [64,'Thế giới của các nguyên tắc','Bé có thể hiểu quy tắc quen thuộc và bắt đầu thử giới hạn.','Duy trì nề nếp nhất quán, giải thích ngắn gọn và đặt giới hạn an toàn.'],
    [75,'Thế giới của các hệ thống','Bé có thể nhận biết nhiều cách giải quyết và phản ứng khác nhau trong tình huống quen thuộc.','Khuyến khích lựa chọn đơn giản, chơi đóng vai và trò chuyện cùng bé.']
  ];
  function leapWeeksHtml(){
    const base=data.baby?.dueDate||data.baby?.birth;
    if(!base)return '<section class="card form-card"><h2>🌦️ Tuần khủng hoảng / Wonder Weeks</h2><p class="muted">Hãy nhập ngày dự sinh (ưu tiên) hoặc ngày sinh trong Hồ sơ để xem các mốc tham khảo.</p><button class="primary" onclick="showTab(\'profile\')">Cập nhật hồ sơ bé</button></section>';
    const start=new Date(base+'T00:00:00'),now=new Date();now.setHours(0,0,0,0);
    const ageDays=Math.floor((now-start)/86400000),ageWeeks=ageDays/7;
    const fmt=d=>d.toLocaleDateString('vi-VN');
    const cards=leapStages.map(([week,name,desc,tip])=>{
      const date=new Date(start);date.setDate(date.getDate()+week*7);
      const daysToWeek=Math.round(week*7-ageDays);
      const active=ageWeeks>=week-1&&ageWeeks<=week+2;
      const status=active?'Có thể đang quanh mốc':daysToWeek>0?'Còn khoảng '+daysToWeek+' ngày':'Mốc tham khảo đã qua';
      return '<article class="card form-card"><div class="section-head"><div><span class="eyebrow">MỐC THAM KHẢO · TUẦN '+week+'</span><h2>'+name+'</h2></div><span class="badge">'+status+'</span></div><p>'+desc+'</p><p><b>Gợi ý đồng hành:</b> '+tip+'</p><small class="muted">Ngày ước tính: '+fmt(date)+'</small></article>';
    }).join('');
    return '<section class="card form-card"><span class="eyebrow">PHÁT TRIỂN THEO TUỔI</span><h2>🌦️ Các tuần khủng hoảng của bé</h2><div class="badge">Tuổi theo mốc: '+Math.max(0,ageWeeks).toFixed(1)+' tuần</div><p class="muted">Ưu tiên tính từ ngày dự sinh nếu có; nếu không, ứng dụng tạm tính từ ngày sinh. Các tuần 5, 8, 12, 19, 26, 37, 46, 55, 64 và 75 là mốc tham khảo phổ biến của Wonder Weeks, không phải quy luật y khoa đã được xác nhận chính xác cho mọi trẻ.</p><p class="muted">Thời điểm và biểu hiện mỗi bé khác nhau. Quấy khóc hoặc thay đổi giấc ngủ có thể do đói, mệt, mọc răng, bệnh hay thay đổi môi trường; không nên mặc định mọi biểu hiện đều do “tuần khủng hoảng”.</p></section>'+cards+'<section class="card form-card"><b>💗 Khi bé khó chịu</b><p class="muted">Kiểm tra nhu cầu cơ bản, giữ lịch sinh hoạt linh hoạt, ôm ấp và trấn an. Nếu bé sốt, bú kém rõ rệt, khó thở, li bì, có dấu hiệu mất nước hoặc bố mẹ thấy bất thường, hãy liên hệ nhân viên y tế.</p></section>';
  }
  function memoryForm(){return '<form id="memoryForm" class="card form-card"><h2>Lưu khoảnh khắc</h2><div class="field"><label>Tiêu đề / cột mốc</label><input name="title" required placeholder="Lần đầu biết lẫy..."></div><div class="field"><label>Ngày</label><input name="date" type="date" value="'+dateNow()+'"></div><div class="field"><label>Ghi chú</label><textarea name="note" rows="2"></textarea></div><div class="field"><label>Ảnh hoặc video (lưu trong trình duyệt)</label><input name="file" type="file" accept="image/*,video/*"></div><button class="primary">Lưu kỷ niệm</button><p class="muted">Ảnh/video được lưu cục bộ trên thiết bị. Không xóa dữ liệu trình duyệt nếu chưa sao lưu; video lớn có thể không lưu được.</p></form>'}
  function memoryList(){return '<section class="card form-card"><h2>Album của bé</h2>'+(data.memories.length?[...data.memories].reverse().map(x=>'<div class="memory-item"><b>'+esc(x.title)+'</b><small>'+esc(x.date)+' · '+esc(x.note||'')+'</small>'+(x.url?(x.kind==='video'?'<video controls src="'+x.url+'"></video>':'<img src="'+x.url+'" alt="Kỷ niệm của bé">'):'')+'<button class="text-btn" data-delete="'+x.id+'">Xóa kỷ niệm</button></div>').join(''):'<p class="muted">Chưa có kỷ niệm.</p>')+'</section>'}
  function saveMemory(e){e.preventDefault();let f=new FormData(e.target),file=f.get('file');const add=url=>{data.memories.push({id:Date.now(),title:f.get('title'),date:f.get('date'),note:f.get('note'),url,kind:file&&file.type.startsWith('video')?'video':'image'});try{save();section('memory')}catch(err){toast('Không đủ dung lượng. Hãy dùng ảnh nhỏ hơn hoặc sao lưu/xóa bớt dữ liệu.')}};if(file&&file.size>0){if(file.size>3*1024*1024){toast('Chọn tệp tối đa 3 MB để tránh đầy bộ nhớ.');return}let r=new FileReader();r.onload=()=>add(r.result);r.readAsDataURL(file)}else add('')}
  function familyForm(){return '<form id="familyForm" class="card form-card"><h2>Thành viên chăm sóc</h2><div class="field"><label>Tên</label><input name="name" required></div><div class="row"><div class="field"><label>Vai trò</label><select name="role"><option>Bố</option><option>Mẹ</option><option>Ông/bà</option><option>Người chăm sóc</option><option>Khác</option></select></div><div class="field"><label>Liên hệ</label><input name="contact"></div></div><button class="primary">Thêm thành viên</button><p class="muted">Hiện tại đây là danh bạ chăm sóc trên thiết bị. Chia sẻ và đồng bộ nhiều điện thoại cần máy chủ/tài khoản dùng chung; chưa tự động đồng bộ.</p></form>'}
  function familyList(){return '<section class="card form-card"><h2>Danh bạ gia đình</h2>'+(data.family.length?data.family.map(x=>'<div class="record"><div><b>'+esc(x.name)+' · '+esc(x.role)+'</b><small>'+esc(x.contact||'')+'</small></div><button class="text-btn" data-delete="'+x.id+'">Xóa</button></div>').join(''):'<p class="muted">Chưa có thành viên.</p>')+'</section>'}
  function saveFamily(e){e.preventDefault();let f=new FormData(e.target);data.family.push({id:Date.now(),name:f.get('name'),role:f.get('role'),contact:f.get('contact')});save();section('family')}
  function reminderForm(){return '<form id="reminderForm" class="card form-card"><h2>Tạo nhắc nhở</h2><div class="field"><label>Nội dung</label><input name="title" required placeholder="Tái khám, tiêm chủng..."></div><div class="row"><div class="field"><label>Ngày</label><input name="date" type="date" value="'+dateNow()+'" required></div><div class="field"><label>Giờ</label><input name="time" type="time"></div></div><div class="field"><label>Ghi chú</label><input name="note"></div><button class="primary">Lưu nhắc nhở</button><button type="button" class="secondary" id="enableNotifications">Bật thông báo trên thiết bị</button><p class="muted">Thông báo trình duyệt chỉ hoạt động khi thiết bị/trình duyệt cho phép; trên iPhone cần thêm ứng dụng vào Màn hình chính và cấp quyền thông báo nếu iOS hỗ trợ. Nhắc tự động không bảo đảm khi ứng dụng đã đóng.</p></form>'}
  function reminderList(){return '<section class="card form-card"><h2>Tất cả nhắc nhở</h2>'+(data.reminders.length?[...data.reminders].sort((a,b)=>a.date.localeCompare(b.date)).map(x=>'<div class="record"><div><b>'+esc(x.title)+(x.done?' ✓':'')+'</b><small>'+esc(x.date)+' '+esc(x.time||'')+' · '+esc(x.note||'')+'</small></div><button class="text-btn" data-delete="'+x.id+'">Xóa</button></div>').join(''):'<p class="muted">Chưa có nhắc nhở.</p>')+'</section>'}
  function saveReminder(e){e.preventDefault();let f=new FormData(e.target);data.reminders.push({id:Date.now(),title:f.get('title'),date:f.get('date'),time:f.get('time'),note:f.get('note'),done:false});save();section('reminders')}
  function reportHtml(){
    const end=new Date(),start=new Date();start.setDate(start.getDate()-29);
    const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    const from=iso(start),to=iso(end),entries=(data.entries||[]).filter(x=>x.date>=from&&x.date<=to).sort((a,b)=>a.date.localeCompare(b.date));
    const health=(data.health||[]).filter(x=>x.date>=from&&x.date<=to),feed=entries.filter(x=>x.type==='feeding'),sleep=entries.filter(x=>x.type==='sleep'),meals=entries.filter(x=>x.type==='meal'),growth=entries.filter(x=>x.type==='growth');
    const milk=feed.reduce((s,x)=>s+(Number(x.amount)||0),0),sleepM=sleep.reduce((s,x)=>s+(Number(x.duration)||0),0),active=new Set(entries.map(x=>x.date)).size;
    const last=[...growth].reverse().find(x=>x.weight||x.height||x.head),vax=Object.values(data.vaccineRecords||{}),vaxDone=vax.filter(x=>x.actualDate||x.legacyDone).length;
    const temps=health.map(x=>{const m=String(x.value||'').match(/(\d{2}(?:[.,]\d)?)/);return m?{date:x.date,time:x.time||'',value:Number(m[1].replace(',','.')),note:x.symptoms||x.note||''}:null}).filter(x=>x&&x.value>=34&&x.value<=43).sort((a,b)=>(a.date+' '+a.time).localeCompare(b.date+' '+b.time)).slice(-12);
    const medicines=(data.medicines||[]).filter(x=>(x.start||'')<=to&&(!x.end||x.end>=from));
    const fmt=n=>Number(n||0).toLocaleString('vi-VN');
    return '<div id="printArea" class="card form-card bc37-report"><div class="bc37-title"><span class="eyebrow">BABYCARE AI 3.7 · HỒ SƠ GIA ĐÌNH</span><h2>📑 Báo cáo chăm sóc 30 ngày</h2><p>'+esc(data.baby.name||'Bé yêu')+' · '+esc(data.baby.birth||'Chưa có ngày sinh')+' · '+esc(data.baby.sex||'Chưa cập nhật')+'</p><small>'+from+' đến '+to+'</small></div>'+
    '<div class="report-grid"><div><small>Tổng sữa đã ghi</small><b>'+fmt(milk)+' ml</b></div><div><small>Thời gian ngủ đã ghi</small><b>'+(sleepM/60).toFixed(1)+' giờ</b></div><div><small>Bữa ăn đã ghi</small><b>'+meals.length+'</b></div><div><small>Ngày có nhật ký</small><b>'+active+'/30</b></div><div><small>Ghi nhận sức khỏe</small><b>'+health.length+'</b></div><div><small>Mũi tiêm đã đánh dấu</small><b>'+vaxDone+'</b></div></div>'+
    '<h3>📈 Trung bình theo ngày có nhật ký</h3><p>'+(active?Math.round(milk/active):0)+' ml sữa/ngày · '+(active?(sleepM/60/active).toFixed(1):'0.0')+' giờ ngủ/ngày · '+(active?(meals/active).toFixed(1):'0.0')+' bữa/ngày.</p>'+
    '<h3>⚖️ Số đo tăng trưởng gần nhất</h3><p>'+(last?'Ngày '+esc(last.date)+' · Cân nặng: '+esc(last.weight||'—')+' kg · Chiều dài: '+esc(last.height||'—')+' cm · Vòng đầu: '+esc(last.head||'—')+' cm.':'Chưa có số đo trong giai đoạn này.')+'</p>'+
    '<h3>🌡️ Diễn biến nhiệt độ đã ghi</h3>'+(temps.length?'<div class="bc48-temp-list">'+temps.map(x=>'<div><span>'+esc(x.date)+' '+esc(x.time)+'</span><b>'+x.value.toFixed(1)+' °C</b><small>'+esc(x.note)+'</small></div>').join('')+'</div>':'<p>Chưa có số đo nhiệt độ hợp lệ trong 30 ngày.</p>')+
    '<h3>💊 Thuốc / vitamin có lịch trong giai đoạn</h3>'+(medicines.length?'<ul>'+medicines.map(x=>'<li>'+esc(x.name)+' · '+esc(x.dose||'Liều chưa ghi')+' · '+esc(x.start||'')+' → '+esc(x.end||'Đang theo dõi')+'</li>').join('')+'</ul>':'<p>Chưa có lịch thuốc trong giai đoạn này.</p>')+
    '<h3>🩺 Sức khỏe gần đây</h3>'+(health.length?'<ul>'+health.slice(-8).map(x=>'<li>'+esc(x.date)+' · '+esc(x.kind)+' · '+esc(x.value||'')+' '+esc(x.note||'')+'</li>').join('')+'</ul>':'<p>Chưa có bản ghi sức khỏe trong giai đoạn này.</p>')+
    '<h3>📝 Nhật ký chăm sóc</h3><p>'+entries.length+' bản ghi: '+feed.length+' lần uống sữa, '+sleep.length+' lần ngủ, '+meals.length+' bữa ăn và '+growth.length+' lần đo tăng trưởng.</p>'+
    '<p class="bc37-disclaimer">Báo cáo chỉ tổng hợp dữ liệu gia đình đã nhập. Ngày không có dữ liệu không đồng nghĩa bé không được chăm sóc. Không dùng báo cáo này để tự chẩn đoán hoặc thay thế tư vấn y tế.</p>'+
    '<div class="bc37-buttons no-print"><button class="primary" id="printReport">🖨️ In / Lưu PDF</button><button class="secondary" id="exportReportCsv">📥 Xuất Excel / CSV</button></div></div>';
  }
  function exportReportCsv(){
    const end=new Date(),start=new Date();start.setDate(start.getDate()-29);
    const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    const from=iso(start),to=iso(end),rows=[['Ngày','Nhóm','Nội dung','Giá trị','Ghi chú']];
    const cell=v=>String(v??'').replace(/\r?\n/g,' ').trim();
    (data.entries||[]).filter(x=>x.date>=from&&x.date<=to).forEach(x=>{
      let value=x.type==='feeding'?(x.amount||0)+' ml':x.type==='sleep'?(Number(x.duration)||0)+' phút':x.type==='growth'?'Cân nặng '+(x.weight||'')+' kg; dài '+(x.height||'')+' cm; vòng đầu '+(x.head||'')+' cm':(x.value||x.amount||'');
      rows.push([x.date,x.type,x.title||x.food||'',value,x.note||'']);
    });
    (data.health||[]).filter(x=>x.date>=from&&x.date<=to).forEach(x=>rows.push([x.date+' '+(x.time||''),'Sức khỏe',x.kind||'',x.value||'',(x.severity?'Mức độ: '+x.severity+'; ':'')+(x.symptoms||'')+' '+(x.note||'')]));
    (data.medicines||[]).filter(x=>(x.start||'')<=to&&(!x.end||x.end>=from)).forEach(x=>rows.push([x.start||from,'Thuốc / vitamin',x.name||'',x.dose||'',(x.time||'')+' '+(x.note||'')]));
    Object.entries(data.vaccineRecords||{}).forEach(([id,x])=>{if(x.actualDate&&x.actualDate>=from&&x.actualDate<=to)rows.push([x.actualDate,'Tiêm chủng',id,x.product||'Đã tiêm',x.note||''])});
    const csv='\\uFEFF'+rows.map(row=>row.map(v=>'"'+cell(v).replace(/"/g,'""')+'"').join(',')).join('\\r\\n');
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='BabyCare-Report-'+from+'-'+to+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1200);
  }
  function backupHtml(){return '<div class="card form-card"><h2>☁️ Đồng bộ giữa các thiết bị</h2><p class="muted">Dữ liệu được mã hóa đường truyền và lưu trong Cloudflare D1 của ứng dụng. Dùng cùng một khóa đồng bộ trên Safari và biểu tượng màn hình chính.</p><div class="field"><label>Khóa đồng bộ riêng (giữ bí mật)</label><input id="syncKeyInput" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Tạo khóa mới hoặc dán khóa đã có" value="'+esc(localStorage.getItem('babycare_v2_sync_key')||'')+'"></div><div class="row"><button class="secondary" id="makeSyncKey" type="button">Tạo khóa mới</button><button class="secondary" id="saveSyncKey" type="button">Lưu khóa</button></div><div class="row"><button class="secondary" id="pullSync" type="button">Tải dữ liệu từ Cloud</button><button class="primary" id="pushSync" type="button">Lưu dữ liệu lên Cloud</button></div><p id="syncStatus" class="muted" role="status">Chưa kiểm tra đồng bộ.</p><p class="muted">Lần đầu: tạo khóa → lưu khóa → lưu dữ liệu lên Cloud. Không chia sẻ khóa dài này; dùng mã ghép nối bên dưới để thêm thiết bị.</p><hr><h3>🔗 Kết nối thiết bị bằng mã 6 số</h3><button class="primary" id="createPairCode" type="button">Tạo mã kết nối 5 phút</button><p id="pairCodeDisplay" class="muted" role="status"></p><div class="field"><label>Nhập mã 6 số từ thiết bị chính</label><input id="pairCodeInput" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" placeholder="000000"></div><button class="secondary" id="joinPairCode" type="button">Kết nối thiết bị này</button><p id="pairStatus" class="muted" role="status">Mỗi mã chỉ dùng một lần, hết hạn sau 5 phút. Có thể tạo mã mới để ghép nối tối đa 10 thiết bị.</p></div><div class="card form-card"><h2>Xuất bản sao dự phòng</h2><p class="muted">Tệp sao lưu bao gồm dữ liệu và khóa đồng bộ để chuyển sang thiết bị khác. Giữ tệp ở nơi an toàn.</p><button class="primary" id="exportData">Tải bản sao JSON</button><h2>Khôi phục dữ liệu</h2><input id="importData" type="file" accept="application/json"><p class="muted">Khôi phục sẽ thay thế dữ liệu BabyCare hiện có trên thiết bị này. Hãy xuất bản sao trước khi nhập.</p></div>'}
  const SYNC_KEY='babycare_v2_sync_key',SYNC_REV='babycare_v2_sync_revision',SYNC_DIRTY='babycare_v2_sync_dirty',SYNC_CONFLICT='babycare_v2_sync_conflict';
  function exportData(){let backup={...data,_babycareSyncKey:localStorage.getItem(SYNC_KEY)||''};let blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='BabyCare-backup-'+dateNow()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
  async function createPairCode(){
    const key=currentSyncKey();if(!key)return;
    const b=$('#createPairCode');if(b)b.disabled=true;
    const out=$('#pairCodeDisplay');if(out)out.textContent='Đang tạo mã kết nối…';
    try{
      const r=await fetch('/api/pair',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'create',key})});
      const j=await r.json();if(!r.ok)throw Error(j.error||'Không tạo được mã');
      if(out)out.textContent='MÃ KẾT NỐI: '+j.code+' · Có hiệu lực đến '+new Date(j.expiresAt).toLocaleTimeString('vi-VN')+'. Chỉ dùng một lần.';
    }catch(e){if(out)out.textContent='Lỗi: '+e.message}
    finally{if(b)b.disabled=false}
  }
  async function joinPairCode(){
    const code=($('#pairCodeInput')?.value||'').trim();
    const status=$('#pairStatus');const b=$('#joinPairCode');
    if(!/^\d{6}$/.test(code)){if(status)status.textContent='Vui lòng nhập đúng mã gồm 6 chữ số.';return}
    if(!confirm('Kết nối thiết bị này với dữ liệu BabyCare của gia đình? Nếu Cloud đã có hồ sơ, dữ liệu hiện tại trên thiết bị này sẽ được thay bằng dữ liệu gia đình. Hãy sao lưu trước nếu cần.'))return;
    if(b)b.disabled=true;if(status)status.textContent='Đang xác thực mã kết nối…';
    try{
      const pairResponse=await fetch('/api/pair',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'redeem',code})});
      const pair=await pairResponse.json();if(!pairResponse.ok)throw Error(pair.error||'Mã không hợp lệ hoặc đã hết hạn');
      const key=pair.key;localStorage.setItem(SYNC_KEY,key);
      const keyInput=$('#syncKeyInput');if(keyInput)keyInput.value=key;
      if(status)status.textContent='Đã xác thực mã. Đang tải bản dữ liệu chung…';
      const cloudResponse=await fetch('/api/sync',{headers:{Authorization:'Bearer '+key},cache:'no-store'});
      const cloud=await cloudResponse.json();if(!cloudResponse.ok)throw Error(cloud.error||'Không đọc được dữ liệu Cloud');
      if(!cloud.found){localStorage.removeItem(SYNC_REV);if(status)status.textContent='Đã ghép khóa thành công, nhưng Cloud chưa có dữ liệu. Hãy mở thiết bị chính và lưu dữ liệu lên Cloud trước.';return}
      const remote=await decryptSyncData(cloud.encrypted,key);
      if(!remote||typeof remote!=='object'||!remote.baby)throw Error('Dữ liệu Cloud không hợp lệ.');
      localStorage.setItem('babycare_v2_data',JSON.stringify(remote));
      localStorage.setItem(SYNC_REV,cloud.updatedAt);
      localStorage.removeItem(SYNC_DIRTY);localStorage.removeItem(SYNC_CONFLICT);
      if(status)status.textContent='Đã ghép nối và tải đúng dữ liệu gia đình. Đang làm mới…';
      location.reload();
    }catch(e){if(status)status.textContent='Không kết nối được: '+e.message}
    finally{if(b)b.disabled=false}
  }
  function syncMessage(message){const el=$('#syncStatus');if(el)el.textContent=message; if(typeof toast==='function')toast(message)}
  function currentSyncKey(){const input=$('#syncKeyInput');const key=(input?.value||localStorage.getItem(SYNC_KEY)||'').trim();if(key.length<32){syncMessage('Khóa đồng bộ phải có ít nhất 32 ký tự.');return ''}localStorage.setItem(SYNC_KEY,key);return key}
  function makeSyncKey(){const bytes=new Uint8Array(32);crypto.getRandomValues(bytes);const key=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');$('#syncKeyInput').value=key;localStorage.setItem(SYNC_KEY,key);localStorage.removeItem(SYNC_REV);syncMessage('Đã tạo khóa mới. Hãy lưu khóa ở nơi an toàn và chỉ dùng cho thiết bị của gia đình.')}
  function saveSyncKey(){const key=currentSyncKey();if(key)syncMessage('Đã lưu khóa trên thiết bị này. Nếu là khóa mới, hãy bấm “Lưu dữ liệu lên Cloud”.')}
  async function pullCloud(){const key=currentSyncKey();if(!key)return;const b=$('#pullSync');if(b)b.disabled=true;syncMessage('Đang kiểm tra dữ liệu trên Cloud…');try{const r=await fetch('/api/sync',{headers:{Authorization:'Bearer '+key},cache:'no-store'});const j=await r.json();if(!r.ok)throw Error(j.error||'Không tải được dữ liệu');if(!j.found){localStorage.removeItem(SYNC_REV);syncMessage('Cloud chưa có dữ liệu. Trên thiết bị chứa hồ sơ đúng, hãy chọn “Lưu dữ liệu lên Cloud”.');return}if(syncDirty){syncMessage('Thiết bị này còn thay đổi chưa đồng bộ. Hãy xuất bản sao JSON trước; thao tác tải Cloud sẽ thay thế dữ liệu cục bộ.');return}if(!confirm('Tìm thấy dữ liệu Cloud cập nhật '+new Date(j.updatedAt).toLocaleString('vi-VN')+'. Tải xuống sẽ thay thế dữ liệu trên thiết bị này. Bạn đã sao lưu chưa?'))return;const remote=await decryptSyncData(j.encrypted,key);if(!remote||typeof remote!=='object'||!remote.baby)throw Error('Không giải mã được dữ liệu. Hãy kiểm tra khóa đồng bộ.');localStorage.setItem('babycare_v2_data',JSON.stringify(remote));localStorage.setItem(SYNC_REV,j.updatedAt);setSyncDirty(false);setSyncConflict(false);syncMessage('Đã tải dữ liệu Cloud. Đang làm mới ứng dụng…');location.reload()}catch(e){syncMessage('Đồng bộ thất bại: '+e.message+'. Kiểm tra cấu hình D1/DB trên Cloudflare.')}finally{if(b)b.disabled=false}}
  async function pushCloud(silent=false){const key=currentSyncKey();if(!key)return;const b=$('#pushSync');if(b)b.disabled=true;if(!silent)syncMessage('Đang lưu dữ liệu lên Cloud…');try{const encrypted=await encryptSyncData(data,key);const payload=JSON.stringify(encrypted);if(payload.length>700000)throw Error('Dữ liệu vượt giới hạn 700 KB. Hãy giảm ảnh/video trong album hoặc chỉ sao lưu JSON cục bộ.');const r=await fetch('/api/sync',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify({encrypted,expectedUpdatedAt:localStorage.getItem(SYNC_REV)||null})});const j=await r.json();if(r.status===409){reportSyncConflict('Phát hiện chỉnh sửa trên thiết bị khác. Bản Cloud và bản trên máy này đều được giữ nguyên; không có dữ liệu nào bị ghi đè. Hãy sao lưu dữ liệu trên cả hai thiết bị trước khi hợp nhất.');return false}if(!r.ok)throw Error(j.error||'Không lưu được dữ liệu');localStorage.setItem(SYNC_REV,j.updatedAt);setSyncConflict(false);if(!silent)syncMessage('Đã đồng bộ lên Cloud lúc '+new Date(j.updatedAt).toLocaleTimeString('vi-VN')+'.');return true}catch(e){if(!silent)syncMessage('Đồng bộ thất bại: '+e.message);return false}finally{if(b)b.disabled=false}}
  function hexKeyBytes(key){if(!/^[a-f0-9]{64}$/i.test(key))throw Error('Khóa đồng bộ không hợp lệ.');const out=new Uint8Array(32);for(let i=0;i<32;i++)out[i]=parseInt(key.slice(i*2,i*2+2),16);return out}
  function toB64(bytes){let bin='';for(let i=0;i<bytes.length;i+=0x8000)bin+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(bin)}
  function fromB64(value){const bin=atob(value);const out=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);return out}
  async function encryptSyncData(value,key){const cryptoKey=await crypto.subtle.importKey('raw',hexKeyBytes(key),{name:'AES-GCM'},false,['encrypt']);const iv=crypto.getRandomValues(new Uint8Array(12));const plain=new TextEncoder().encode(JSON.stringify(value));const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},cryptoKey,plain);return {iv:toB64(iv),ciphertext:toB64(new Uint8Array(encrypted)),algorithm:'AES-GCM'}}
  async function decryptSyncData(envelope,key){if(!envelope||envelope.algorithm!=='AES-GCM')throw Error('Dữ liệu Cloud không đúng định dạng mã hóa.');const cryptoKey=await crypto.subtle.importKey('raw',hexKeyBytes(key),{name:'AES-GCM'},false,['decrypt']);const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:fromB64(envelope.iv)},cryptoKey,fromB64(envelope.ciphertext));return JSON.parse(new TextDecoder().decode(plain))}
  // Đồng bộ tự động: đẩy thay đổi sau 2 giây; kiểm tra Cloud mỗi 7 giây.
  // Cờ dirty/conflict được lưu bền vững để tải lại trang không làm mất thay đổi chưa đồng bộ.
  let syncTimer=null,syncBusy=false;
  let syncDirty=localStorage.getItem(SYNC_DIRTY)==='1';
  let syncConflict=localStorage.getItem(SYNC_CONFLICT)==='1';
  let syncGeneration=0,lastAutoPull=0,lastConflictNotice=0;
  const AUTO_PUSH_DELAY=2000;
  const AUTO_PULL_INTERVAL=3000;
  function hasLocalBabyData(){
    return !!(data.baby && Object.values(data.baby).some(v=>String(v||'').trim()) ||
      (data.entries||[]).length || (data.vaccines||[]).length ||
      (data.vaccineRecords && Object.keys(data.vaccineRecords).length) ||
      (data.health||[]).length || (data.medicines||[]).length ||
      (data.memories||[]).length || (data.reminders||[]).length);
  }
  function setSyncDirty(value){
    syncDirty=!!value;
    if(syncDirty)localStorage.setItem(SYNC_DIRTY,'1');
    else localStorage.removeItem(SYNC_DIRTY);
  }
  function setSyncConflict(value){
    syncConflict=!!value;
    if(syncConflict)localStorage.setItem(SYNC_CONFLICT,'1');
    else localStorage.removeItem(SYNC_CONFLICT);
  }
  function reportSyncConflict(message){
    setSyncConflict(true);
    const now=Date.now();
    if(now-lastConflictNotice>30000){
      lastConflictNotice=now;
      if(typeof toast==='function')toast(message||'Có thay đổi từ thiết bị khác. BabyCare giữ nguyên dữ liệu ở cả hai phía, chưa tự ghi đè.');
    }
    const status=$('#syncStatus');
    if(status)status.textContent=message||'Đang có xung đột đồng bộ. Dữ liệu trên thiết bị này vẫn được giữ nguyên; hãy sao lưu hai phía trước khi hợp nhất.';
  }
  async function autoPullCloud(){
    const key=localStorage.getItem(SYNC_KEY);
    if(!key || syncBusy || !navigator.onLine) return;
    const now=Date.now();
    if(now-lastAutoPull<AUTO_PULL_INTERVAL-500) return;
    lastAutoPull=now;
    syncBusy=true;
    try{
      const r=await fetch('/api/sync',{headers:{Authorization:'Bearer '+key},cache:'no-store'});
      const j=await r.json();
      if(!r.ok) throw Error(j.error||'Không kiểm tra được Cloud');
      if(!j.found) return;
      const currentRev=localStorage.getItem(SYNC_REV)||'';
      if(j.updatedAt===currentRev) return;
      // Nếu thiết bị này có thay đổi chưa đẩy lên, tuyệt đối không tự tải đè.
      if(syncDirty){
        reportSyncConflict('Cloud có dữ liệu mới trong khi thiết bị này cũng có thay đổi chưa đồng bộ. Không bên nào bị ghi đè; hãy sao lưu dữ liệu hai thiết bị để hợp nhất.');
        return;
      }
      if(syncConflict){
        reportSyncConflict('Đang tạm dừng đồng bộ do xung đột trước đó. Dữ liệu cục bộ vẫn được giữ nguyên.');
        return;
      }
      // Thiết bị mới đã có dữ liệu riêng: hỏi trước khi nhận dữ liệu Cloud.
      if(!currentRev && hasLocalBabyData()){
        const accept=confirm('Cloud có dữ liệu. Tải về sẽ thay thế dữ liệu đang có trên thiết bị này. Bạn đã sao lưu dữ liệu hiện tại chưa?');
        if(!accept) return;
      }
      const remote=await decryptSyncData(j.encrypted,key);
      if(!remote || typeof remote!=='object' || !remote.baby) throw Error('Dữ liệu Cloud không hợp lệ hoặc khóa đồng bộ không đúng.');
      localStorage.setItem('babycare_v2_data',JSON.stringify(remote));
      localStorage.setItem(SYNC_REV,j.updatedAt);
      setSyncDirty(false);
      location.reload();
    }catch(e){
      console.warn('BabyCare auto pull:',e);
    }finally{syncBusy=false}
  }
  async function autoPushCloud(){
    if(syncBusy || !syncDirty || syncConflict || !localStorage.getItem(SYNC_KEY) || !navigator.onLine) return;
    syncBusy=true;
    const generationAtStart=syncGeneration;
    try{
      const ok=await pushCloud(true);
      if(ok && generationAtStart===syncGeneration)setSyncDirty(false);
      else if(!ok && typeof toast==='function')toast('Chưa đồng bộ được. Dữ liệu trên máy vẫn được giữ nguyên.');
    }finally{syncBusy=false}
  }
  window.babycareScheduleSync=()=>{
    if(!localStorage.getItem(SYNC_KEY)) return;
    syncGeneration++;
    setSyncDirty(true);
    if(syncConflict)return;
    if(syncTimer) clearTimeout(syncTimer);
    syncTimer=setTimeout(autoPushCloud,AUTO_PUSH_DELAY);
  };
  // Đồng bộ ngay khi ứng dụng mở; kiểm tra Cloud mỗi 3 giây khi trang đang hoạt động. iOS có thể tạm dừng timer khi app ở nền.
  window.addEventListener('pageshow',()=>autoPullCloud());
  window.addEventListener('focus',()=>autoPullCloud());
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){autoPullCloud();checkReminders()}});
  window.addEventListener('online',()=>{autoPullCloud();autoPushCloud()});
  setTimeout(autoPullCloud,500);
  setInterval(()=>{if(!document.hidden)autoPullCloud()},AUTO_PULL_INTERVAL);
  function importData(e){let file=e.target.files[0];if(!file)return;let r=new FileReader();r.onload=()=>{try{let d=JSON.parse(r.result);if(!d||typeof d!=='object'||!d.baby)throw Error();if(!confirm('Thay thế dữ liệu BabyCare hiện tại bằng bản sao này?'))return;const syncKey=String(d._babycareSyncKey||'');delete d._babycareSyncKey;localStorage.setItem('babycare_v2_data',JSON.stringify(d));if(syncKey.length>=32)localStorage.setItem('babycare_v2_sync_key',syncKey);localStorage.removeItem('babycare_v2_sync_revision');location.reload()}catch(_){toast('Tệp sao lưu không hợp lệ.')}};r.readAsText(file)}
  function removeItem(type,id){let map={health:'health',medicine:'medicines',water:'water',memory:'memories',family:'family',reminders:'reminders'}[type];if(!map)return;data[map]=data[map].filter(x=>String(x.id)!==String(id));save();section(type)}
  $('#view').addEventListener('click',e=>{if(e.target.id==='enableNotifications')enableNotifications();const b=e.target.closest('[data-water-edit]');if(b){const x=data.water.find(v=>String(v.id)===b.dataset.waterEdit),form=$('#waterForm');if(!x||!form)return;form.dataset.editId=x.id;form.querySelector('[name=amount]').value=x.amount;form.querySelector('[name=time]').value=x.time||'';form.querySelector('[name=kind]').value=x.kind||'Nước lọc';let date=form.querySelector('[name=date]');if(!date){form.insertAdjacentHTML('afterbegin','<div class="field"><label>Ngày ghi nhận</label><input name="date" type="date"></div>');date=form.querySelector('[name=date]')}date.value=x.date||dateNow();form.querySelector('button.primary').textContent='Lưu chỉnh sửa';form.scrollIntoView({behavior:'smooth',block:'center'});}});
  async function enableNotifications(){if(!('Notification'in window)){toast('Trình duyệt không hỗ trợ thông báo');return}let p=await Notification.requestPermission();toast(p==='granted'?'Đã cấp quyền thông báo. Hãy giữ ứng dụng hoạt động để nhận nhắc.':'Chưa cấp quyền thông báo')}
  function checkReminders(){if(!('Notification'in window)||Notification.permission!=='granted')return;let key='bc-reminder-'+dateNow();if(localStorage.getItem(key))return;let due=data.reminders.filter(x=>!x.done&&x.date===dateNow());if(!due.length)return;localStorage.setItem(key,'1');due.forEach(x=>{try{new Notification('BabyCare AI – '+x.title,{body:(x.time||'')+' '+(x.note||'')})}catch(_){}})}
  checkReminders();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkReminders()});
  // BabyCare AI 4.5 — dashboard thông minh, chỉ đọc dữ liệu đã ghi và không đổi cấu trúc lưu trữ.
  function bc45Date(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  function bc45Rows(date){return (data.entries||[]).filter(x=>x.date===date)}
  function bc45UpcomingVaccine(){
    if(!data.baby.birth||typeof vaccineSchedule!=='function')return null;
    return [...vaccineSchedule(),...(data.customVaccines||[])]
      .filter(x=>!data.vaccineRecords?.[x.id]?.actualDate&&!data.vaccineRecords?.[x.id]?.legacyDone)
      .sort((a,b)=>String(a.dueDate).localeCompare(String(b.dueDate)))[0]||null;
  }
  function bc45Dashboard(){
    const host=$('#app');if(!host||host.classList.contains('hidden'))return;
    let card=$('#bc3-dashboard');
    if(!card){card=document.createElement('section');card.id='bc3-dashboard';card.className='bc3-wrap';const stats=$('.stats-grid');if(stats)stats.insertAdjacentElement('afterend',card);else host.append(card)}
    const now=new Date(),todayKey=bc45Date(now),todayRows=bc45Rows(todayKey);
    const days=Array.from({length:7},(_,i)=>{const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-(6-i));const key=bc45Date(d),rows=bc45Rows(key);return {key,label:d.toLocaleDateString('vi-VN',{weekday:'short'}),milk:rows.filter(x=>x.type==='feeding').reduce((s,x)=>s+(Number(x.amount)||0),0),sleep:rows.filter(x=>x.type==='sleep').reduce((s,x)=>s+(Number(x.duration)||0),0),meals:rows.filter(x=>x.type==='meal').length,count:rows.length}});
    const maxMilk=Math.max(1,...days.map(x=>x.milk)),maxSleep=Math.max(1,...days.map(x=>x.sleep));
    const milk=todayRows.filter(x=>x.type==='feeding').reduce((s,x)=>s+(Number(x.amount)||0),0);
    const meals=todayRows.filter(x=>x.type==='meal').length;
    const sleepRows=todayRows.filter(x=>x.type==='sleep');
    const sleepMinutes=sleepRows.reduce((s,x)=>s+(Number(x.duration)||0),0);
    const activeSleep=sleepRows.find(x=>x.start&&!x.end);
    const sleepLabel=activeSleep?'Đang ngủ':(sleepMinutes/60).toFixed(1)+' giờ';
    const latestGrowth=(data.entries||[]).filter(x=>x.type==='growth').sort((a,b)=>String(b.date).localeCompare(String(a.date)))[0];
    const next=bc45UpcomingVaccine();
    const daysUntil=next?.dueDate?Math.round((new Date(next.dueDate+'T00:00:00')-new Date(todayKey+'T00:00:00'))/86400000):null;
    const vaxLabel=daysUntil===null?'':daysUntil<0?'Quá ngày gợi ý '+Math.abs(daysUntil)+' ngày':daysUntil===0?'Đến ngày gợi ý':'Còn '+daysUntil+' ngày';
    const age=data.baby.birth?(typeof ageText==='function'?ageText(data.baby):''):'Chưa có ngày sinh';
    const avatar=data.baby.sex==='Bé gái'?'👧':data.baby.sex==='Bé trai'?'👦':'🧸';
    const bar=(v,m)=>v>0?Math.max(4,Math.round(v/m*100)):0;
    const growthText=latestGrowth?('Lần đo gần nhất: '+latestGrowth.date+' · '+(latestGrowth.weight?latestGrowth.weight+' kg':'')+(latestGrowth.height?' · '+latestGrowth.height+' cm':'')):'Chưa có số đo tăng trưởng';
    card.innerHTML=
      '<div class="bc45-welcome"><div><span class="bc45-kicker">BABYCARE AI 4.5 · BẢNG ĐIỀU KHIỂN</span><h2>Chào '+esc(data.baby.name||'gia đình bé')+' 💗</h2><p>'+esc(age)+' · '+now.toLocaleDateString('vi-VN',{weekday:'long',day:'2-digit',month:'2-digit',year:'numeric'})+'</p></div><div class="bc45-avatar">'+avatar+'<i>✨</i></div></div>'+
      '<div class="bc45-grid">'+
        '<div><span>🍼</span><small>Sữa đã ghi hôm nay</small><b>'+milk.toLocaleString('vi-VN')+' ml</b><em>'+todayRows.filter(x=>x.type==='feeding').length+' lần ghi</em></div>'+
        '<div><span>😴</span><small>Giấc ngủ hôm nay</small><b>'+sleepLabel+'</b><em>'+sleepRows.length+' giấc đã ghi'+(activeSleep?' · chưa nhập giờ thức':'')+'</em></div>'+
        '<div><span>🥣</span><small>Bữa ăn hôm nay</small><b>'+meals+' bữa</b><em>'+todayRows.filter(x=>x.type==='meal').length+' lần ghi</em></div>'+
        '<div><span>📏</span><small>Tăng trưởng</small><b>'+(latestGrowth&&latestGrowth.weight?esc(latestGrowth.weight)+' kg':'Chưa cập nhật')+'</b><em>'+esc(growthText)+'</em></div>'+
      '</div>'+
      '<div class="bc45-vaccine">'+(next?'<div><span>💉 MŨI TIÊM TIẾP THEO (THAM KHẢO)</span><b>'+esc(next.name)+'</b><small>'+esc(next.dueDate||'Chưa có ngày')+' · '+esc(vaxLabel)+'</small></div><button type="button" data-bc45-action="vaccines">Mở sổ tiêm</button>':'<div><span>💉 LỊCH TIÊM</span><b>'+(data.baby.birth?'Chưa có mũi chưa ghi nhận trong lịch đang hiển thị':'Thêm ngày sinh để xem lịch gợi ý')+'</b><small>Lịch thực tế cần xác nhận với cơ sở tiêm chủng.</small></div><button type="button" data-bc45-action="vaccines">Xem lịch</button>')+'</div>'+
      '<div class="bc45-chart-head"><b>📈 Nhật ký 7 ngày gần nhất</b><small>Chỉ tính dữ liệu đã nhập</small></div>'+
      '<div class="bc45-chart">'+days.map(x=>'<div class="bc45-day" title="'+x.key+' · '+x.milk+' ml · '+(x.sleep/60).toFixed(1)+' giờ · '+x.meals+' bữa"><div class="bc45-bars"><i style="height:'+bar(x.milk,maxMilk)+'%"></i><i style="height:'+bar(x.sleep,maxSleep)+'%"></i></div><b>'+x.label+'</b><small>'+x.count+' ghi nhận</small></div>').join('')+'</div>'+
      '<div class="bc45-legend"><span>🩷 Sữa</span><span>💜 Giấc ngủ</span></div>'+
      '<p class="bc45-note">'+(todayRows.length?'Hôm nay đã có '+todayRows.length+' ghi nhận.':'Hôm nay chưa có nhật ký. Bạn có thể bắt đầu ghi nhận khi cần.')+' Ngày trống không có nghĩa là bé bỏ ăn hoặc không ngủ.</p>'+
      '<div class="bc45-actions"><button type="button" data-bc45-action="feeding">＋ Ghi sữa</button><button type="button" data-bc45-action="sleep">🌙 Ghi ngủ</button><button type="button" data-bc45-action="meal">🥑 Ghi ăn</button><button type="button" data-bc45-action="ai">🧠 AI tổng kết hôm nay</button></div>';
    card.querySelectorAll('[data-bc45-action]').forEach(b=>b.onclick=()=>{
      const action=b.dataset.bc45Action;
      if(action==='ai'){window.babycareAskAI?.('Hãy tổng kết nhật ký chăm sóc bé trong hôm nay dựa đúng vào dữ liệu đã ghi: lượng sữa, số lần uống, giấc ngủ (phân biệt giấc đã kết thúc và giấc đang ngủ), các bữa ăn, lịch tiêm sắp tới nếu có. Nêu dữ liệu còn thiếu; không tự đặt mục tiêu y khoa, không chẩn đoán và không suy diễn ngày trống.');return}
      if(action==='vaccines'){if(typeof showTab==='function')showTab('vaccines');return}
      document.querySelector('[data-open="'+action+'"]')?.click();
    });
  }
  bc45Dashboard();
  setInterval(bc45Dashboard,3000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)bc45Dashboard()});

})();