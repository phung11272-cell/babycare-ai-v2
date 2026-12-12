/* BabyCare AI – bộ tính năng mở rộng */
(()=>{
  const $=s=>document.querySelector(s);
  const APP_VERSION='4.1.0';
  const APP_BUILD_DATE='12/12/2026';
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
      '<div class="feature-grid">'+btn('health','Sức khỏe','❤️')+btn('medicine','Thuốc & vitamin','💊')+btn('water','Nước uống','💧')+btn('milestones','Phát triển','🧠')+btn('leaps','Tuần khủng hoảng','🌦️')+btn('memory','Kỷ niệm','📸')+btn('family','Gia đình','👨‍👩‍👧')+btn('reminders','Nhắc nhở','🔔')+btn('report','Báo cáo tháng','📊')+btn('backup','Sao lưu dữ liệu','☁️')+'</div>'+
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
    const titles={health:'❤️ Sức khỏe',medicine:'💊 Thuốc & vitamin',water:'💧 Nước uống',milestones:'🧠 Phát triển',leaps:'🌦️ Tuần khủng hoảng',memory:'📸 Nhật ký trưởng thành',family:'👨‍👩‍👧 Gia đình',reminders:'🔔 Nhắc nhở',report:'📊 Báo cáo sức khỏe tháng',backup:'☁️ Sao lưu & chuyển dữ liệu'};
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
    if(type==='backup')html+=backupHtml();
    $('#view').innerHTML=html;$('#backFeatures').onclick=render;
    $('#healthForm')?.addEventListener('submit',saveHealth);
    $('#medicineForm')?.addEventListener('submit',saveMedicine);
    $('#waterForm')?.addEventListener('submit',saveWater);
    $('#memoryForm')?.addEventListener('submit',saveMemory);
    $('#familyForm')?.addEventListener('submit',saveFamily);
    $('#reminderForm')?.addEventListener('submit',saveReminder);
    $('#printReport')?.addEventListener('click',()=>window.print());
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
  function healthForm(){return '<form id="healthForm" class="card form-card"><h2>Ghi nhận sức khỏe</h2><div class="field"><label>Loại ghi nhận</label><select name="kind"><option>Nhiệt độ</option><option>Triệu chứng</option><option>Khám bệnh</option><option>Kết quả xét nghiệm</option><option>Dị ứng / phản ứng</option><option>Khác</option></select></div><div class="row"><div class="field"><label>Giá trị (ví dụ 37.5 °C)</label><input name="value" placeholder="Nhập giá trị"></div><div class="field"><label>Ngày</label><input name="date" type="date" value="'+dateNow()+'"></div></div><div class="field"><label>Triệu chứng / ghi chú / hướng dẫn bác sĩ</label><textarea name="note" rows="3" placeholder="Mô tả tình trạng, thời điểm bắt đầu..."></textarea></div><button class="primary">Lưu sức khỏe</button></form>'}
  function healthList(){return '<section class="card form-card"><h2>Lịch sử sức khỏe</h2>'+(data.health.length?[...data.health].reverse().map(x=>'<div class="record"><div><b>'+esc(x.kind)+' · '+esc(x.value||'')+'</b><small>'+esc(x.date)+' · '+esc(x.note||'')+'</small></div><button class="text-btn" data-delete="'+x.id+'">Xóa</button></div>').join(''):'<p class="muted">Chưa có dữ liệu.</p>')+'</section>'}
  function saveHealth(e){e.preventDefault();let f=new FormData(e.target);data.health.push({id:Date.now(),kind:f.get('kind'),value:f.get('value'),date:f.get('date')||dateNow(),note:f.get('note')});save();section('health');}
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
    const fmt=n=>Number(n||0).toLocaleString('vi-VN');
    return '<div id="printArea" class="card form-card bc37-report"><div class="bc37-title"><span class="eyebrow">BABYCARE AI 3.7 · HỒ SƠ GIA ĐÌNH</span><h2>📑 Báo cáo chăm sóc 30 ngày</h2><p>'+esc(data.baby.name||'Bé yêu')+' · '+esc(data.baby.birth||'Chưa có ngày sinh')+' · '+esc(data.baby.sex||'Chưa cập nhật')+'</p><small>'+from+' đến '+to+'</small></div>'+
    '<div class="report-grid"><div><small>Tổng sữa đã ghi</small><b>'+fmt(milk)+' ml</b></div><div><small>Thời gian ngủ đã ghi</small><b>'+(sleepM/60).toFixed(1)+' giờ</b></div><div><small>Bữa ăn đã ghi</small><b>'+meals.length+'</b></div><div><small>Ngày có nhật ký</small><b>'+active+'/30</b></div><div><small>Ghi nhận sức khỏe</small><b>'+health.length+'</b></div><div><small>Mũi tiêm đã đánh dấu</small><b>'+vaxDone+'</b></div></div>'+
    '<h3>📈 Trung bình theo ngày có nhật ký</h3><p>'+(active?Math.round(milk/active):0)+' ml sữa/ngày · '+(active?(sleepM/60/active).toFixed(1):'0.0')+' giờ ngủ/ngày · '+(active?(meals/active).toFixed(1):'0.0')+' bữa/ngày.</p>'+
    '<h3>⚖️ Số đo tăng trưởng gần nhất</h3><p>'+(last?'Ngày '+esc(last.date)+' · Cân nặng: '+esc(last.weight||'—')+' kg · Chiều dài: '+esc(last.height||'—')+' cm · Vòng đầu: '+esc(last.head||'—')+' cm.':'Chưa có số đo trong giai đoạn này.')+'</p>'+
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
    (data.health||[]).filter(x=>x.date>=from&&x.date<=to).forEach(x=>rows.push([x.date,'Sức khỏe',x.kind||'',x.value||'',x.note||'']));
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
  // BabyCare AI 3.0 — bảng điều khiển sinh động, dùng dữ liệu hiện có, không thay đổi cấu trúc lưu trữ.
  function bc3Date(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  function bc3Daily(date){
    const a=(data.entries||[]).filter(x=>x.date===date);
    return {milk:a.filter(x=>x.type==='feeding').reduce((s,x)=>s+(+x.amount||0),0),
      sleep:a.filter(x=>x.type==='sleep').reduce((s,x)=>s+(+x.duration||0),0),
      meals:a.filter(x=>x.type==='meal').length, count:a.length};
  }
  function bc3Streak(){
    let n=0;const days=new Set((data.entries||[]).map(x=>x.date).concat((data.health||[]).map(x=>x.date)));
    for(let i=0;i<365;i++){const d=new Date();d.setDate(d.getDate()-i);if(days.has(bc3Date(d)))n++;else if(i>0)break;}
    return n;
  }
  function bc3Dashboard(){
    const host=document.querySelector('#app');if(!host||host.classList.contains('hidden'))return;
    let card=document.getElementById('bc3-dashboard');
    if(!card){card=document.createElement('section');card.id='bc3-dashboard';card.className='bc3-wrap';const stats=document.querySelector('.stats-grid');if(stats)stats.insertAdjacentElement('afterend',card);else host.append(card);}
    const now=new Date(),days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));return {date:bc3Date(d),label:d.toLocaleDateString('vi-VN',{weekday:'short'}),...bc3Daily(bc3Date(d))}});
    const maxMilk=Math.max(1,...days.map(x=>x.milk)),maxSleep=Math.max(1,...days.map(x=>x.sleep));
    const today=days[6],streak=bc3Streak(),age=typeof ageMonths==='function'?ageMonths():0;
    const avatar=age<6?'🧸':age<12?'👶':age<24?'🧒':'🧒🏻';
    const next=(data.reminders||[]).filter(x=>!x.done&&x.date>=dateNow()).sort((a,b)=>a.date.localeCompare(b.date))[0];
    const doneMilestones=(data.milestones||[]).length;
    const bar=(v,m)=>Math.max(4,Math.round(v/m*100));
    card.innerHTML='<div class="bc3-welcome"><div><span class="bc3-kicker">BABYCARE AI 3.0 · HÀNH TRÌNH CỦA BÉ</span><h2>Mỗi ngày một điều kỳ diệu ✨</h2><p>'+esc(data.baby.name||'Bé yêu')+' đang lớn lên từng ngày. Cùng lưu lại những khoảnh khắc đáng nhớ nhé!</p><div class="bc3-chips"><span>🔥 '+streak+' ngày ghi nhật ký</span><span>🌱 '+doneMilestones+' cột mốc</span></div></div><div class="bc3-avatar">'+avatar+'<i>💗</i></div></div>'+
    '<div class="bc3-section-title"><b>📈 Tuần này của bé</b><small>7 ngày gần nhất</small></div>'+
    '<div class="bc3-week">'+days.map(x=>'<div class="bc3-day"><div class="bc3-bars"><i style="height:'+bar(x.milk,maxMilk)+'%"></i><i style="height:'+bar(x.sleep,maxSleep)+'%"></i></div><b>'+x.label+'</b><small>'+x.count+' ghi nhận</small></div>').join('')+'</div>'+
    '<div class="bc3-legend"><span><i class="milk-dot"></i> Sữa (ml)</span><span><i class="sleep-dot"></i> Ngủ (phút)</span></div>'+
    '<div class="bc3-today"><div><small>HÔM NAY</small><b>🍼 '+today.milk+' ml sữa</b></div><div><small>&nbsp;</small><b>🌙 '+(today.sleep/60).toFixed(1)+' giờ ngủ</b></div><div><small>&nbsp;</small><b>🥣 '+today.meals+' bữa ăn</b></div></div>'+
    '<div class="bc3-next">'+(next?'<span>🔔 Nhắc sắp tới</span><b>'+esc(next.title)+'</b><small>'+esc(next.date)+' '+esc(next.time||'')+'</small>':'<span>🌷 Hôm nay thật tuyệt!</span><b>Chưa có nhắc nhở sắp tới</b><small>Thêm lịch nhắc để không bỏ lỡ việc quan trọng.</small>')+'</div>'+
    '<div class="bc3-actions"><button data-bc3="milestones">🌱 Cột mốc</button><button data-bc3="memory">📸 Kỷ niệm</button><button data-bc3="report">📊 Báo cáo</button></div>';
    card.querySelectorAll('[data-bc3]').forEach(b=>b.onclick=()=>section(b.dataset.bc3));
  }
  bc3Dashboard();
  setInterval(bc3Dashboard,2500);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)bc3Dashboard()});

})();