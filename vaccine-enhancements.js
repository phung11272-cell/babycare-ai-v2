/* BabyCare AI 3.5 – vaccine dashboard, reminders and export */
(function(){
  const escV=s=>typeof esc==='function'?esc(s):String(s??'');
  const daysV=()=>Math.max(0,Math.min(30,Number(data.vaccineReminderDays??7)));
  const dateV=d=>typeof fmtDate==='function'?fmtDate(d):d;
  function allVax(){return [...vaccineSchedule(),...(data.customVaccines||[])];}
  function statsVax(){
    const all=allVax(),now=typeof today!=='undefined'?today:new Date().toISOString().slice(0,10);
    const pending=all.filter(x=>!data.vaccineRecords?.[x.id]?.actualDate&&!data.vaccineRecords?.[x.id]?.legacyDone);
    return {all:all.length,done:all.length-pending.length,overdue:pending.filter(x=>dayDiff(x.dueDate,now)<0).length,soon:pending.filter(x=>{const d=dayDiff(x.dueDate,now);return d>=0&&d<=30}).length,next:pending.filter(x=>dayDiff(x.dueDate,now)>=0).sort((a,b)=>a.dueDate.localeCompare(b.dueDate)).slice(0,3)};
  }
  const originalRender=window.renderVaccines;
  if(typeof originalRender==='function'){
    window.renderVaccines=function(){
      let html=originalRender();
      if(!data.baby?.birth)return html;
      const s=statsVax(),opts=[1,3,7,14,30],next=s.next.length?s.next.map(x=>'<div class="v35-next"><span>'+escV(x.name)+'</span><b>'+dateV(x.dueDate)+'</b></div>').join(''):'<p class="muted">Chưa có mũi sắp tới trong lịch hiện tại.</p>';
      const panel='<section class="card form-card v35-dashboard"><span class="eyebrow">BABYCARE AI 3.5 · QUẢN LÝ TIÊM CHỦNG</span><h2>💉 Tổng quan sổ tiêm</h2><div class="v35-stats"><div><b>'+s.done+'</b><small>Đã ghi nhận</small></div><div><b>'+s.overdue+'</b><small>Quá ngày gợi ý</small></div><div><b>'+s.soon+'</b><small>Trong 30 ngày</small></div></div><h3>⏰ Các mốc tiếp theo</h3>'+next+'<div class="v35-controls"><label>Nhắc trước ngày gợi ý</label><select id="v35Lead">'+opts.map(n=>'<option value="'+n+'" '+(daysV()===n?'selected':'')+'>'+n+' ngày</option>').join('')+'</select></div><div class="v35-actions"><button class="secondary" id="v35Export">⬇ Xuất sổ tiêm CSV</button><button class="secondary" id="v35Print">🖨 In sổ tiêm</button></div><p class="muted">Thông báo trình duyệt được kiểm tra khi mở ứng dụng hoặc quay lại ứng dụng; không đảm bảo gửi khi app đã đóng hoàn toàn nếu chưa cấu hình dịch vụ push trên máy chủ.</p></section><section class="card form-card v35-filter"><div class="field"><label>Tìm mũi tiêm</label><input id="v35Search" placeholder="Nhập tên vắc xin hoặc bệnh cần phòng..."></div><div class="field"><label>Lọc trạng thái</label><select id="v35Status"><option value="all">Tất cả mũi tiêm</option><option value="pending">Chưa ghi nhận</option><option value="done">Đã ghi nhận</option><option value="overdue">Quá ngày gợi ý</option></select></div></section>';
      return html.replace('<h2>📅 Lịch tiêm theo tuổi</h2>',panel+'<h2>📅 Lịch tiêm theo tuổi</h2>');
    };
  }
  window.checkVaccineNotifications=function(){
    if(!('Notification'in window)||Notification.permission!=='granted'||!data.baby?.birth)return;
    const lead=daysV(),now=typeof today!=='undefined'?today:new Date().toISOString().slice(0,10);
    const due=allVax().filter(x=>!data.vaccineRecords?.[x.id]?.actualDate&&!data.vaccineRecords?.[x.id]?.legacyDone).filter(x=>{const n=dayDiff(x.dueDate,now);return n>=0&&n<=lead});
    if(!due.length)return;
    const stamp=now+':'+lead;if(data.vaxNoticeDate===stamp)return;
    data.vaxNoticeDate=stamp;save();
    const title='BabyCare AI – nhắc lịch tiêm';
    const body=due.slice(0,4).map(x=>x.name+' ('+dateV(x.dueDate)+')').join('; ');
    if(navigator.serviceWorker?.ready)navigator.serviceWorker.ready.then(reg=>reg.showNotification(title,{body,icon:'/icon.svg',tag:'baby-vaccine-'+now})).catch(()=>{try{new Notification(title,{body})}catch(e){}});
    else try{new Notification(title,{body})}catch(e){}
  };
  function csvCell(v){return '"'+String(v??'').replace(/"/g,'""')+'"';}
  function exportVax(){
    const rows=[['Tên mũi tiêm','Tuổi/mốc','Ngày gợi ý','Ngày đã tiêm','Tên vắc xin','Số lô','Cơ sở tiêm','Ngày hẹn tiếp','Ghi chú','Trạng thái']];
    allVax().forEach(x=>{const r=data.vaccineRecords?.[x.id]||{};rows.push([x.name,x.age||'',x.dueDate||'',r.actualDate||'',r.product||'',r.lot||'',r.facility||'',r.nextDate||'',r.note||'',r.actualDate?'Đã tiêm':r.legacyDone?'Đã tích trước đây':'Chưa ghi nhận'])});
    const csv='\uFEFF'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n');
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='BabyCare_So_Tiem_Chung.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  document.addEventListener('change',e=>{
    if(e.target.id==='v35Lead'){data.vaccineReminderDays=Number(e.target.value)||7;data.vaxNoticeDate='';save();toast('Đã cập nhật thời gian nhắc tiêm');window.checkVaccineNotifications();return;}
    if(e.target.id==='v35Status'||e.target.id==='v35Search')filterCards();
  });
  document.addEventListener('input',e=>{if(e.target.id==='v35Search')filterCards();});
  function filterCards(){
    const q=(document.querySelector('#v35Search')?.value||'').toLocaleLowerCase('vi'),status=document.querySelector('#v35Status')?.value||'all',now=typeof today!=='undefined'?today:new Date().toISOString().slice(0,10);
    document.querySelectorAll('.vax-card').forEach(card=>{
      const id=card.dataset.vaxCard,x=allVax().find(v=>v.id===id),r=data.vaccineRecords?.[id]||{},done=!!(r.actualDate||r.legacyDone),over=!done&&dayDiff(x?.dueDate||now,now)<0;
      const matchText=!q||card.textContent.toLocaleLowerCase('vi').includes(q),matchStatus=status==='all'||(status==='done'&&done)||(status==='pending'&&!done)||(status==='overdue'&&over);
      card.hidden=!(matchText&&matchStatus);
    });
  }
  document.addEventListener('click',e=>{
    if(e.target.closest('#v35Export')){exportVax();toast('Đã xuất sổ tiêm chủng CSV');}
    if(e.target.closest('#v35Print')){window.print();}
  });
  window.addEventListener('focus',()=>window.checkVaccineNotifications());
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)window.checkVaccineNotifications();});
})();