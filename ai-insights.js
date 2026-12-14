/* BabyCare AI 5.1 — bảng tổng quan chăm sóc và lối tắt phân tích */
(function(){
 const $=s=>document.querySelector(s);
 function render(){
  const host=$('#app');if(!host||host.classList.contains('hidden'))return;
  let card=$('#bc36-insights');if(!card){card=document.createElement('section');card.id='bc36-insights';card.className='card bc36-card';const dash=$('#bc3-dashboard');const stats=host.querySelector('.stats-grid');(dash||stats||host).insertAdjacentElement('afterend',card)}
  const c=window.babycareAIContext?.();if(!c)return;
  const t=c.totals||{},days=c.daily||[],active=days.length,avgMilk=active?Math.round((t.milkMl||0)/active):0,avgSleep=active?((t.sleepHours||0)/active).toFixed(1):'0.0';
  const health=(c.recentHealth||[]).length,meds=(c.medicines||[]).length,growth=(c.recentEntries||[]).filter(x=>x.type==='growth').length;
  card.innerHTML='<div class="bc36-head"><div><span class="eyebrow">BABYCARE AI 5.1</span><h2>🧠 AI hiểu nhật ký của bé</h2><p>Tổng quan từ dữ liệu gia đình đã ghi trong 30 ngày gần nhất.</p></div><span class="bc36-badge">AI</span></div>'+
   '<div class="bc36-stats"><div><b>'+(t.milkMl||0).toLocaleString('vi-VN')+' ml</b><small>Tổng sữa đã ghi</small></div><div><b>'+(t.sleepHours||0)+' giờ</b><small>Tổng thời gian ngủ</small></div><div><b>'+(t.mealRecords||0)+'</b><small>Lượt ghi bữa ăn</small></div><div><b>'+active+'/30</b><small>Ngày có nhật ký</small></div><div><b>'+health+'</b><small>Ghi nhận sức khỏe gần đây</small></div><div><b>'+growth+'</b><small>Lần đo tăng trưởng gần đây</small></div></div>'+
   '<p class="bc36-note">Trung bình theo ngày có ghi nhận: '+avgMilk+' ml sữa · '+avgSleep+' giờ ngủ. Có '+meds+' mục thuốc/vitamin đã lưu. Đây là thống kê nhật ký, không phải đánh giá y khoa; ngày trống không được hiểu là bé không được chăm sóc.</p>'+
   '<div class="bc36-actions"><button type="button" data-bc36="Phân tích nhật ký hôm nay từ todaySummary: lượng sữa, số lần uống, ngủ, ăn dặm, nước/chất lỏng và sức khỏe nếu có. Nêu dữ liệu thiếu; không chẩn đoán hoặc tự đặt mục tiêu y khoa.">🌞 Hôm nay</button><button type="button" data-bc36="Tổng kết 7 ngày gần nhất từ dữ liệu đã ghi: sữa, giấc ngủ, ăn dặm, sức khỏe. Chỉ ra xu hướng có bằng chứng và dữ liệu còn thiếu; không suy diễn ngày trống.">📅 7 ngày</button><button type="button" data-bc36="Tổng kết 30 ngày gần nhất: sữa, ngủ, ăn dặm, tăng trưởng, sức khỏe, thuốc và tiêm chủng nếu có. Nêu xu hướng, phần thiếu và câu hỏi nên chuẩn bị khi khám.">📊 30 ngày</button><button type="button" data-bc36="Rà soát nhật ký gần đây và nêu điều gia đình nên theo dõi hoặc trao đổi với bác sĩ. Không chẩn đoán, không khuyên tự đổi liều thuốc.">💗 Lưu ý</button></div>'+
   '<button type="button" class="secondary" id="bc50OpenCenter">Mở AI Care Center →</button>';
  card.querySelectorAll('[data-bc36]').forEach(b=>b.onclick=()=>window.babycareAskAI?.(b.dataset.bc36));
  card.querySelector('#bc50OpenCenter')?.addEventListener('click',()=>{const more=document.querySelector('.nav-item[data-tab="more"]');more?.click();setTimeout(()=>document.querySelector('[data-feature="ai"]')?.click(),80)});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
 setInterval(render,5000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
})();
