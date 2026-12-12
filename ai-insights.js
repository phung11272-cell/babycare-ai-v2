/* BabyCare AI 3.6 — tổng quan nhật ký và câu hỏi phân tích nhanh */
(function(){
 const $=s=>document.querySelector(s);
 function localDate(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
 function render(){
  const host=$('#app');if(!host||host.classList.contains('hidden'))return;
  let card=$('#bc36-insights');if(!card){card=document.createElement('section');card.id='bc36-insights';card.className='card bc36-card';const dash=$('#bc3-dashboard');const stats=host.querySelector('.stats-grid');(dash||stats||host).insertAdjacentElement('afterend',card)}
  const c=window.babycareAIContext?.();if(!c)return;
  const t=c.totals,days=c.daily||[],active=days.length,avgMilk=active?Math.round(t.milkMl/active):0,avgSleep=active?(t.sleepHours/active).toFixed(1):'0.0';
  card.innerHTML='<div class="bc36-head"><div><span class="eyebrow">BABYCARE AI 4.0</span><h2>🧠 AI hiểu nhật ký của bé</h2><p>Phân tích dữ liệu gia đình đã ghi trong 30 ngày gần nhất.</p></div><span class="bc36-badge">AI</span></div>'+
   '<div class="bc36-stats"><div><b>'+t.milkMl.toLocaleString('vi-VN')+' ml</b><small>Tổng sữa đã ghi</small></div><div><b>'+t.sleepHours+' giờ</b><small>Tổng thời gian ngủ</small></div><div><b>'+t.mealRecords+'</b><small>Lượt ghi bữa ăn</small></div><div><b>'+active+'/30</b><small>Ngày có nhật ký</small></div></div>'+
   '<p class="bc36-note">Trung bình theo ngày có ghi nhận: '+avgMilk+' ml sữa · '+avgSleep+' giờ ngủ. Ngày trống không được hiểu là bé không ăn hoặc không ngủ.</p>'+
   '<div class="bc36-actions"><button type="button" data-bc36="Hãy tổng hợp và phân tích nhật ký CHỈ TRONG HÔM NAY từ todaySummary trong dữ liệu. Trình bày lượng sữa, số lần uống, tổng thời gian và số giấc ngủ, từng món/lượng ăn, nước/chất lỏng nếu có; nêu điểm đáng chú ý, phần còn thiếu và gợi ý theo dõi tiếp. Không tự đặt mục tiêu y khoa hoặc kết luận bệnh; không xem ngày/khung giờ trống là bé không được chăm sóc.">🌞 Phân tích hôm nay</button><button type="button" data-bc36="Tóm tắt nhật ký 30 ngày gần nhất của bé. Nêu xu hướng sữa, giấc ngủ, ăn dặm và tăng trưởng; chỉ dựa trên dữ liệu đã ghi, chỉ rõ phần dữ liệu còn thiếu.">📊 Tổng kết 30 ngày</button><button type="button" data-bc36="So sánh 7 ngày gần nhất với 7 ngày trước đó từ nhật ký của bé. Nêu thay đổi có dữ liệu hỗ trợ và không suy diễn ngày trống.">📈 So sánh 2 tuần</button><button type="button" data-bc36="Kiểm tra nhật ký gần đây xem có điểm nào cần gia đình theo dõi thêm hoặc trao đổi với bác sĩ. Không chẩn đoán; nêu rõ giới hạn dữ liệu.">💗 Điều cần lưu ý</button></div>';
  card.querySelectorAll('[data-bc36]').forEach(b=>b.onclick=()=>window.babycareAskAI?.(b.dataset.bc36));
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
 setInterval(render,4000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
})();
