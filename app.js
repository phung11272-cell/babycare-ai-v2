const $=s=>document.querySelector(s), today=(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();
const KEY='babycare_v2_data';
let data=JSON.parse(localStorage.getItem(KEY)||'null')||{baby:{},entries:[],vaccines:[],chat:[]};
const save=()=>{localStorage.setItem(KEY,JSON.stringify(data));if(typeof window.babycareScheduleSync==='function')window.babycareScheduleSync();};
const fmtDate=d=>new Date(d+'T00:00:00').toLocaleDateString('vi-VN');
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),2200)}
function ageText(b){if(!b.birth)return 'Chưa có ngày sinh';let m=Math.max(0,(new Date().getFullYear()-new Date(b.birth+'T00:00:00').getFullYear())*12+new Date().getMonth()-new Date(b.birth+'T00:00:00').getMonth());return m<1?'Dưới 1 tháng':m+' tháng tuổi'}
function refresh(){let e=data.entries.filter(x=>x.date===today);$('#today').textContent=fmtDate(today);$('#babySummary').textContent=data.baby.name?data.baby.name+' • '+ageText(data.baby):'Thêm hồ sơ bé để bắt đầu theo dõi.';$('#greeting').textContent=data.baby.name?'Chào '+data.baby.name+' yêu! 💗':'Chào bạn và bé yêu! 💗';$('#milkTotal').textContent=e.filter(x=>x.type==='feeding').reduce((s,x)=>s+(+x.amount||0),0)+' ml';$('#sleepTotal').textContent=(e.filter(x=>x.type==='sleep').reduce((s,x)=>s+(+x.duration||0),0)/60).toFixed(1)+' giờ';$('#mealTotal').textContent=e.filter(x=>x.type==='meal').length+' bữa';let list=[...data.entries].reverse().slice(0,5);$('#recentList').innerHTML=list.length?list.map(entryHTML).join(''):'Chưa có hoạt động. Hãy ghi nhận lần đầu nhé!';$('#reminderSummary').innerHTML=renderHomeReminders();renderMilkPrompt(e);renderAnalytics()}
function renderMilkPrompt(todayRows){
 const panel=$('#milkLogPrompt');if(!panel)return;
 const feeds=(todayRows||[]).filter(x=>x.type==='feeding');
 const total=feeds.reduce((s,x)=>s+(Number(x.amount)||0),0);
 if(!feeds.length){
  panel.innerHTML='<div class="milk-prompt-copy"><span class="milk-prompt-icon">🍼</span><div><b>Đừng quên ghi lượng sữa bé đã uống hôm nay</b><small>Chưa có lần uống sữa nào được ghi vào nhật ký hôm nay. Hãy thêm sau mỗi cữ bú để theo dõi tổng lượng sữa.</small></div></div><button type="button" class="milk-prompt-btn" onclick="openModal(\'feeding\')">＋ Thêm cữ sữa</button>';
  panel.classList.add('needs-log');
 }else{
  panel.innerHTML='<div class="milk-prompt-copy"><span class="milk-prompt-icon">✅</span><div><b>Đã ghi '+Math.round(total).toLocaleString('vi-VN')+' ml sữa hôm nay</b><small>'+feeds.length+' lần uống đã được lưu. Nếu bé vừa uống thêm, hãy cập nhật nhật ký nhé.</small></div></div><button type="button" class="milk-prompt-btn secondary" onclick="openModal(\'feeding\')">＋ Ghi thêm sữa</button>';
  panel.classList.remove('needs-log');
 }
}
let analyticsRange=7;
function localDay(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function renderAnalytics(){
 const panel=$('#analyticsPanel');if(!panel)return;
 const days=[];const now=new Date();
 for(let i=analyticsRange-1;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i);const key=localDay(d);const rows=data.entries.filter(x=>x.date===key);days.push({key,label:analyticsRange===7?['CN','T2','T3','T4','T5','T6','T7'][d.getDay()]:String(d.getDate()),milk:rows.filter(x=>x.type==='feeding').reduce((s,x)=>s+(+x.amount||0),0),sleep:rows.filter(x=>x.type==='sleep').reduce((s,x)=>s+(+x.duration||0),0)/60,meals:rows.filter(x=>x.type==='meal').length,has:rows.length>0})}
 const milk=days.reduce((s,x)=>s+x.milk,0),sleep=days.reduce((s,x)=>s+x.sleep,0),meals=days.reduce((s,x)=>s+x.meals,0),active=days.filter(x=>x.has).length;
 $('#bc32Period').textContent=analyticsRange+' ngày gần nhất';
 $('#bc32Milk').textContent=Math.round(milk).toLocaleString('vi-VN')+' ml';
 $('#bc32Sleep').textContent=sleep.toFixed(1)+' giờ';
 $('#bc32Meals').textContent=meals+' bữa';
 $('#bc32Days').textContent=active+'/'+analyticsRange;
 document.querySelectorAll('[data-range]').forEach(b=>b.classList.toggle('active',+b.dataset.range===analyticsRange));
 const maxMilk=Math.max(1,...days.map(x=>x.milk)),maxSleep=Math.max(1,...days.map(x=>x.sleep));
 $('#bc32Chart').innerHTML=days.map(x=>{const h1=x.milk?Math.max(3,x.milk/maxMilk*100):0,h2=x.sleep?Math.max(3,x.sleep/maxSleep*100):0;return '<div class="bc32-day" title="'+x.key+' · '+Math.round(x.milk)+' ml sữa · '+x.sleep.toFixed(1)+' giờ ngủ · '+x.meals+' bữa"><div class="bc32-bars"><i class="bc32-milk" style="height:'+h1+'%"></i><i class="bc32-sleep" style="height:'+h2+'%"></i></div><b>'+x.label+'</b>'+(analyticsRange===30?'<small>'+x.key.slice(5)+'</small>':'')+'</div>'}).join('');
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-range]');if(b){analyticsRange=+b.dataset.range===30?30:7;renderAnalytics()}});

// ===== BabyCare 3.3 – WHO growth tracking (0–24 months) =====
let whoIndicator='weight';
const whoZ=[-1.881,-1.036,0,1.036,1.881],whoLabels=['P3','P15','P50','P85','P97'];
function whoAgeMonths(date){if(!data.baby.birth||!date)return null;const a=new Date(data.baby.birth+'T00:00:00'),b=new Date(date+'T00:00:00');if(isNaN(a)||isNaN(b)||b<a)return null;return (b-a)/86400000/30.4375}
function whoLms(ind,age){
 const sex=data.baby.sex==='Bé gái'?'girls':data.baby.sex==='Bé trai'?'boys':null;if(!sex||age<0||age>24)return null;
 const rows=window.WHO_GROWTH?.[ind]?.[sex];if(!rows)return null;
 const lo=Math.floor(age),hi=Math.min(24,Math.ceil(age)),t=age-lo,a=rows[lo],b=rows[hi];
 return a.map((v,i)=>i===0?age:v+(b[i]-v)*t);
}
function whoZScore(x,l,m,s){if(!(x>0&&m>0&&s>0))return null;return Math.abs(l)<1e-8?Math.log(x/m)/s:(Math.pow(x/m,l)-1)/(l*s)}
function whoPercentile(z){const sign=z<0?-1:1,x=Math.abs(z)/Math.sqrt(2),t=1/(1+.3275911*x),erf=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return Math.max(0,Math.min(100,50*(1+sign*erf)))}
function whoValue(lms,z){const [age,L,M,S]=lms;return Math.abs(L)<1e-8?M*Math.exp(S*z):M*Math.pow(1+L*S*z,1/L)}
function whoGrowthRecords(ind){const key={weight:'weight',length:'height',head:'head'}[ind];return data.entries.filter(x=>x.type==='growth'&&x.date&&x[key]!==''&&x[key]!=null&&Number(x[key])>0).map(x=>({date:x.date,value:+x[key],age:whoAgeMonths(x.date)})).filter(x=>x.age!==null&&x.age>=0&&x.age<=24).sort((a,b)=>a.date.localeCompare(b.date))}
function whoGrowthChart(ind){
 const defs={weight:{title:'Cân nặng theo tuổi',unit:'kg',key:'weight'},length:{title:'Chiều dài theo tuổi',unit:'cm',key:'height'},head:{title:'Vòng đầu theo tuổi',unit:'cm',key:'head'}}[ind];
 const rec=whoGrowthRecords(ind),curves=whoZ.map(z=>({z,pts:Array.from({length:25},(_,m)=>{const l=whoLms(ind,m);return l?{x:m,y:whoValue(l,z)}:null}).filter(Boolean)}));
 if(!whoLms(ind,0))return '<div class="card form-card"><h3>'+defs.title+'</h3><p class="muted">Vui lòng chọn giới tính trong Hồ sơ của bé để xem chuẩn WHO.</p></div>';
 const vals=curves.flatMap(c=>c.pts.map(p=>p.y)).concat(rec.map(x=>x.value)),min=Math.min(...vals)*.88,max=Math.max(...vals)*1.08;
 const W=340,H=178,L=35,R=8,T=8,B=25,px=x=>L+x/24*(W-L-R),py=y=>T+(max-y)/(max-min)*(H-T-B);
 const grid=curves.map((c,i)=>'<path d="'+c.pts.map((p,j)=>(j?'L':'M')+px(p.x).toFixed(1)+','+py(p.y).toFixed(1)).join(' ')+'" class="who-line who-z'+i+'"/>').join('');
 const dots=rec.map(p=>'<circle cx="'+px(p.age).toFixed(1)+'" cy="'+py(p.value).toFixed(1)+'" r="4.2" class="who-dot"><title>'+esc(p.date)+' · '+p.value+' '+defs.unit+'</title></circle>').join('');
 const yTicks=[min,(min+max)/2,max].map(v=>'<text x="30" y="'+(py(v)+3)+'" text-anchor="end" class="who-axis">'+v.toFixed(1)+'</text>').join('');
 const xTicks=[0,6,12,18,24].map(v=>'<text x="'+px(v)+'" y="172" text-anchor="middle" class="who-axis">'+v+'</text>').join('');
 const latest=rec[rec.length-1],lms=latest?whoLms(ind,latest.age):null,z=latest&&lms?whoZScore(latest.value,lms[1],lms[2],lms[3]):null,pct=z===null?null:whoPercentile(z);
 const result=latest?'<div class="who-result"><div><small>Ghi nhận gần nhất · '+esc(latest.date)+'</small><b>'+latest.value.toFixed(1)+' '+defs.unit+'</b></div><div><small>Z-score</small><b>'+z.toFixed(2)+' SD</b></div><div><small>Bách phân vị</small><b>P'+pct.toFixed(0)+'</b></div></div><p class="who-interpret">'+(z < -2?'Kết quả nằm dưới -2 SD so với chuẩn tham chiếu. Nên trao đổi với bác sĩ nhi để đánh giá cùng diễn tiến và tình trạng của bé.':z > 2?'Kết quả nằm trên +2 SD so với chuẩn tham chiếu. Nên trao đổi với bác sĩ nhi để đánh giá thêm.':'Đây là vị trí của số đo trên biểu đồ tham chiếu; cần xem xu hướng qua nhiều lần đo, không kết luận từ một điểm đơn lẻ.')+'</p>':'<p class="muted">Chưa có số đo phù hợp. Nhấn “Ghi tăng trưởng” để thêm cân nặng, chiều dài và vòng đầu.</p>';
 return '<section class="card form-card who-card"><div class="who-card-head"><div><h3>'+defs.title+'</h3><small>WHO · 0–24 tháng · '+defs.unit+'</small></div><span class="who-pill">WHO 2006</span></div><svg class="who-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Biểu đồ '+defs.title+' theo chuẩn WHO">'+yTicks+xTicks+grid+dots+'</svg><div class="who-legend">'+whoLabels.map((x,i)=>'<span><i class="who-z'+i+'"></i>'+x+'</span>').join('')+'<span><i class="who-dot-key"></i>Bé</span></div>'+result+'</section>';
}
function renderWhoGrowth(){
 const el=$('#whoGrowthDashboard');if(!el)return;
 const sex=data.baby.sex==='Bé gái'?'Bé gái':data.baby.sex==='Bé trai'?'Bé trai':'chưa chọn giới tính';
 const age=data.baby.birth?whoAgeMonths(today):null;
 el.innerHTML='<section class="card form-card who-intro"><div><span class="eyebrow">BABYCARE AI 3.3</span><h2>📈 Biểu đồ tăng trưởng WHO</h2><p class="muted">'+(data.baby.name?esc(data.baby.name):'Bé yêu')+' · '+sex+' · '+(age===null?'Chưa có ngày sinh':age.toFixed(1)+' tháng tuổi')+'</p></div><button class="primary" type="button" id="whoAddMeasure">＋ Ghi tăng trưởng</button></section><div class="who-tabs"><button type="button" data-who-ind="weight" class="'+(whoIndicator==='weight'?'active':'')+'">⚖️ Cân nặng</button><button type="button" data-who-ind="length" class="'+(whoIndicator==='length'?'active':'')+'">📏 Chiều dài</button><button type="button" data-who-ind="head" class="'+(whoIndicator==='head'?'active':'')+'">🧠 Vòng đầu</button></div>'+whoGrowthChart(whoIndicator)+'<section class="card form-card"><h3>📋 Các lần đo đã ghi</h3>'+([ ...data.entries].filter(x=>x.type==='growth').sort((a,b)=>b.date.localeCompare(a.date)).map(x=>'<div class="record"><div><b>'+esc(x.date)+'</b><small>'+(x.weight?esc(x.weight)+' kg':'')+(x.height?' · '+esc(x.height)+' cm':'')+(x.head?' · vòng đầu '+esc(x.head)+' cm':'')+'</small></div><span class="badge">'+(whoAgeMonths(x.date)===null?'—':whoAgeMonths(x.date).toFixed(1)+' tháng')+'</span></div>').join('')||'<p class="muted">Chưa có lần đo nào.</p>')+'</section><p class="who-disclaimer">Tham chiếu WHO 2006 LMS cho trẻ 0–24 tháng. Dùng chiều dài đo khi bé nằm; đo cùng dụng cụ và kỹ thuật. Z-score/bách phân vị chỉ là công cụ theo dõi, không phải chẩn đoán. Nếu bé sinh non, cần bác sĩ hướng dẫn hiệu chỉnh tuổi. Các biểu đồ này không áp dụng ngoài phạm vi 0–24 tháng.</p><p class="muted"><a href="https://www.who.int/tools/child-growth-standards/standards/p" target="_blank" rel="noopener">Nguồn chuẩn WHO</a> · <a href="https://www.cdc.gov/growthcharts/who-data-files.htm" target="_blank" rel="noopener">Bảng LMS WHO do CDC/NCHS lưu trữ</a></p>';
 el.querySelector('#whoAddMeasure').onclick=()=>openModal('growth');
 el.querySelectorAll('[data-who-ind]').forEach(b=>b.onclick=()=>{whoIndicator=b.dataset.whoInd;renderWhoGrowth()});
}

function entryHTML(x){let icons={feeding:'🍼',sleep:'🌙',meal:'🥣',growth:'📏'};let editable=['feeding','sleep','meal'].includes(x.type);let detail=x.type==='sleep'?(x.start?new Date(x.start).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'')+(x.end?' → '+new Date(x.end).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):' → Chưa thức dậy'):(fmtDate(x.date)+' · '+(x.time||''));return '<div class="record"><div>'+icons[x.type]+' <b>'+esc(x.title)+'</b><small>'+esc(detail)+' · '+esc(x.note||'')+'</small></div><span class="badge">'+esc(x.value||(x.type==='sleep'?'Đang ngủ':'Đã lưu'))+'</span>'+(editable?'<button type="button" class="text-btn" data-edit-entry="'+esc(x.id)+'">Sửa</button>':'')+'<button type="button" class="delete-entry-btn" data-delete-entry="'+esc(x.id)+'" aria-label="Xóa '+esc(x.title)+'" title="Xóa ghi nhận">🗑️</button></div>'}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toLocalInput(v){if(!v)return '';const d=new Date(v);return isNaN(d)?'':new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}
function openModal(type,entry=null){let config={feeding:['Ghi nhận sữa', [['amount','Lượng sữa (ml)','number'],['date','Ngày','date'],['time','Thời gian','time'],['note','Ghi chú','text']]],sleep:['Ghi nhận giấc ngủ',[['start','Giờ bé bắt đầu ngủ','datetime-local'],['end','Giờ bé thức dậy (có thể nhập sau)','datetime-local'],['note','Ghi chú','text']]],meal:['Ghi nhận ăn dặm',[['food','Món ăn','text'],['amount','Lượng ăn (ml/gram)','text'],['date','Ngày','date'],['time','Thời gian','time'],['note','Ghi chú','text']]],growth:['Cập nhật tăng trưởng',[['weight','Cân nặng (kg)','number'],['height','Chiều dài khi bé nằm (cm; dưới 2 tuổi)','number'],['head','Vòng đầu (cm)','number'],['date','Ngày đo','date']]]};let c=config[type];$('#modalTitle').textContent=entry?'Chỉnh sửa '+c[0].replace('Ghi nhận ',''):c[0];$('#entryForm').dataset.type=type;$('#entryForm').dataset.editId=entry?String(entry.id):'';const vals={...entry};if(type==='sleep'){vals.start=entry?.start?toLocalInput(entry.start):toLocalInput(new Date().toISOString());vals.end=entry?.end?toLocalInput(entry.end):''}$('#entryForm').innerHTML=c[1].map(([n,l,t])=>'<div class="field"><label>'+l+'</label><input name="'+n+'" type="'+t+'" value="'+esc(vals[n]??(n==='date'?today:''))+'" '+(t==='number'?'step="0.1" min="0"':'')+'></div>').join('')+'<button class="primary">'+(entry?'Lưu chỉnh sửa':'Lưu thông tin')+'</button>';$('#modal').classList.remove('hidden')}
$('#entryForm').addEventListener('submit',e=>{e.preventDefault();let f=new FormData(e.target),type=e.target.dataset.type,id=e.target.dataset.editId,x=id?data.entries.find(v=>String(v.id)===id):null;if(!x)x={id:Date.now(),type};x.type=type;x.note=f.get('note')||'';if(type==='feeding'){x.title='Uống sữa';x.amount=+f.get('amount')||0;x.value=x.amount+' ml';x.date=f.get('date')||today;x.time=f.get('time')||''}else if(type==='sleep'){if(!f.get('start')){toast('Vui lòng nhập giờ bé bắt đầu ngủ');return}let start=new Date(f.get('start')),end=f.get('end')?new Date(f.get('end')):null;if(end&&end<=start){toast('Giờ thức dậy phải sau giờ bắt đầu ngủ');return}x.title='Giấc ngủ';x.start=start.toISOString();if(end){x.end=end.toISOString();x.duration=(end-start)/60000;x.value=Math.floor(x.duration/60)+' giờ '+Math.round(x.duration%60)+' phút'}else{delete x.end;delete x.duration;x.value='Đang ngủ · nhập giờ thức dậy sau'}x.date=f.get('start').slice(0,10);x.time=f.get('start').slice(11,16)}else if(type==='meal'){x.title=f.get('food')||'Bữa ăn';x.food=x.title;x.amount=f.get('amount')||'';x.value=x.amount||'Đã ăn';x.date=f.get('date')||today;x.time=f.get('time')||''}else{x.title='Đo tăng trưởng';x.value=(f.get('weight')||'—')+' kg • '+(f.get('height')||'—')+' cm • vòng đầu '+(f.get('head')||'—')+' cm';x.weight=f.get('weight');x.height=f.get('height');x.head=f.get('head');x.date=f.get('date')||today}if(!id)data.entries.push(x);save();$('#modal').classList.add('hidden');refresh();if(!$('#view').classList.contains('hidden')&&document.querySelector('.nav-item.active')?.dataset.tab==='tracking')showTab('tracking');checkVaccineNotifications();toast(id?'Đã cập nhật nhật ký!':'Đã lưu nhật ký bé!')});
document.addEventListener('click',e=>{
 const del=e.target.closest('[data-delete-entry]');
 if(del){
   const id=del.dataset.deleteEntry,record=data.entries.find(v=>String(v.id)===id);
   if(!record)return;
   const label=record.type==='sleep'?'giấc ngủ':(record.title||'ghi nhận này');
   if(!confirm('Bạn có chắc muốn xóa '+label+' đã ghi? Thao tác này sẽ đồng bộ việc xóa sang các thiết bị khác.'))return;
   data.entries=data.entries.filter(v=>String(v.id)!==id);
   save();refresh();
   if(!$('#view').classList.contains('hidden')&&document.querySelector('.nav-item.active')?.dataset.tab==='tracking')showTab('tracking');
   toast('Đã xóa ghi nhận.');
   return;
 }
 const b=e.target.closest('[data-edit-entry]');
 if(b){const x=data.entries.find(v=>String(v.id)===b.dataset.editEntry);if(x)openModal(x.type,x)}
});
$('#closeModal').onclick=()=>$('#modal').classList.add('hidden');
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openModal(b.dataset.open));
function showTab(tab){document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));$('#app').classList.toggle('hidden',tab!=='home');$('#view').classList.toggle('hidden',tab==='home');if(tab==='home')return;let title={tracking:'Nhật ký chăm sóc',vaccines:'Lịch tiêm chủng',menu:'Gợi ý thực đơn',profile:'Hồ sơ của bé'}[tab];let html='<h1>'+title+'</h1>';if(tab==='tracking'){html+='<div class="card form-card">'+(data.entries.length?[...data.entries].reverse().map(entryHTML).join(''):'<div class="empty">Chưa có dữ liệu.</div>')+'</div><div id="whoGrowthDashboard"></div><div class="card form-card"><h2>🌙 Ngủ an toàn cho trẻ nhỏ</h2><p class="muted">Với trẻ dưới 1 tuổi: đặt bé nằm ngửa mỗi lần ngủ; dùng mặt phẳng chắc, phẳng, không nghiêng; không để gối, chăn mềm, thú bông trong chỗ ngủ; ưu tiên ngủ cùng phòng nhưng khác mặt phẳng ngủ ít nhất 6 tháng đầu.</p><a href="https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/a-parents-guide-to-safe-sleep.aspx" target="_blank" rel="noopener">Hướng dẫn ngủ an toàn của AAP</a></div>'}if(tab==='profile'){html+='<form id="profileForm" class="card form-card"><div class="field"><label>Tên bé</label><input name="name" value="'+esc(data.baby.name||'')+'" required></div><div class="field"><label>Ngày sinh</label><input name="birth" type="date" value="'+esc(data.baby.birth||'')+'" required></div><div class="field"><label>Ngày dự sinh (nếu có)</label><input name="dueDate" type="date" value="'+esc(data.baby.dueDate||'')+'"></div><div class="field"><label>Giới tính</label><select name="sex"><option value="">Chọn</option><option '+(data.baby.sex==='Bé trai'?'selected':'')+'>Bé trai</option><option '+(data.baby.sex==='Bé gái'?'selected':'')+'>Bé gái</option></select></div><div class="field"><label>Ghi chú dị ứng / lưu ý</label><textarea name="notes">'+esc(data.baby.notes||'')+'</textarea></div><button class="primary">Lưu hồ sơ</button></form>'}if(tab==='vaccines'){html+=renderVaccines()}if(tab==='menu'){html+=renderMealPlanner()}$('#view').innerHTML=html;if(tab==='tracking')renderWhoGrowth();$('#profileForm')?.addEventListener('submit',e=>{e.preventDefault();let f=new FormData(e.target);data.baby={...data.baby,name:f.get('name'),birth:f.get('birth'),dueDate:f.get('dueDate')||'',sex:f.get('sex'),notes:f.get('notes')};save();refresh();toast('Đã lưu hồ sơ bé')});$('#saveMealPrefs')?.addEventListener('click',()=>{data.baby.mealGoal=$('#mealGoal').value;data.baby.foodAvoid=$('#foodAvoid').value;save();showTab('menu');toast('Đã cập nhật nhu cầu ăn dặm')});
document.querySelectorAll('[data-vax-save]').forEach(b=>b.onclick=()=>{
 const id=b.dataset.vaxSave, card=b.closest('.vax-card'), read=n=>card.querySelector('[name="'+n+'"]')?.value||'';
 const rec=data.vaccineRecords[id]||{};
 rec.actualDate=read('actualDate');if(rec.actualDate)rec.legacyDone=false;rec.product=read('product');rec.lot=read('lot');rec.facility=read('facility');rec.nextDate=read('nextDate');rec.note=read('note');
 data.vaccineRecords[id]=rec;save();showTab('vaccines');toast('Đã lưu sổ tiêm chủng');
});
$('#enableVaxNotice')?.addEventListener('click',async()=>{
 if(!('Notification'in window)){toast('Trình duyệt chưa hỗ trợ thông báo');return}
 const p=await Notification.requestPermission();if(p==='granted'){toast('Đã bật thông báo khi mở ứng dụng');checkVaccineNotifications()}else toast('Bạn chưa cấp quyền thông báo');
});
$('#addCustomVax')?.addEventListener('click',()=>{
 const name=$('#customVaxName').value.trim(),date=$('#customVaxDate').value;
 if(!name||!date){toast('Nhập tên vắc xin và ngày dự kiến');return}
 const id='custom-'+Date.now();data.customVaccines=data.customVaccines||[];data.customVaccines.push({id,name,dueDate:date});
 save();showTab('vaccines');toast('Đã thêm lịch tiêm riêng');
});
}

const mealRecipes=[
{id:'oat-pumpkin',name:'Cháo yến mạch bí đỏ thịt bò',group:'Giàu sắt',tags:['thịt bò','yến mạch'],allergens:[],ingredients:'Yến mạch 15 g, bí đỏ 30 g, thịt bò nạc 15–20 g, dầu ăn cho bé 2–3 ml, nước vừa đủ.',nutrition:'Ước tính mỗi phần nhỏ: 95–120 kcal; protein 5–7 g; sắt khoảng 0,8–1,3 mg; chất xơ 1–2 g.',benefit:'Thịt bò cung cấp sắt và kẽm; yến mạch có chất xơ; bí đỏ bổ sung beta-carotene.',steps:['Rửa sạch bí đỏ, hấp chín mềm.','Thịt bò băm hoặc xay nhuyễn, nấu chín hoàn toàn với ít nước.','Nấu yến mạch đến mềm, trộn bí đỏ và thịt bò.','Xay/nghiền hoặc để lợn cợn tùy kỹ năng ăn; thêm dầu sau khi tắt bếp.'],texture:'6–8 tháng: xay/nghiền mịn; 9–11 tháng: nghiền thô; từ 12 tháng: băm nhỏ mềm.',meal:'Trưa'},
{id:'chicken-sweetpotato',name:'Cháo gà khoai lang rau ngót',group:'Đạm và vitamin',tags:['thịt gà','khoai lang','rau ngót'],allergens:[],ingredients:'Thịt gà bỏ da 20 g, khoai lang 25 g, rau ngót non 10 g, gạo 15 g, dầu ăn 2 ml.',nutrition:'Ước tính: 90–115 kcal; protein 5–7 g; chất xơ 1,5–2,5 g; có vitamin A và folate.',benefit:'Gà cung cấp protein; khoai lang và rau ngót bổ sung chất xơ, vitamin.',steps:['Nấu gạo thành cháo mềm.','Gà luộc/nấu chín kỹ rồi băm hoặc xay.','Khoai lang hấp chín, rau ngót rửa kỹ và nấu mềm.','Trộn tất cả, đun sôi lại; điều chỉnh độ thô theo tuổi.'],texture:'6–8 tháng nghiền mịn; 9–11 tháng băm/nghiền; 12 tháng trở lên miếng mềm nhỏ.',meal:'Trưa'},
{id:'salmon-potato',name:'Cá hồi khoai tây nghiền',group:'Omega-3',tags:['cá hồi','khoai tây'],allergens:['cá'],ingredients:'Cá hồi 20 g đã lọc xương, khoai tây 35 g, bông cải xanh 15 g, dầu ô-liu 2 ml.',nutrition:'Ước tính: 85–110 kcal; protein 5–7 g; chất béo không bão hòa và omega-3; vitamin B12.',benefit:'Cá hồi có DHA/EPA; khoai tây cung cấp năng lượng; bông cải có vitamin C và folate.',steps:['Hấp cá chín hoàn toàn, kiểm tra kỹ từng thớ để loại bỏ xương.','Hấp khoai tây và bông cải đến thật mềm.','Nghiền khoai, tán cá và băm rau; trộn cùng dầu.','Không thêm muối/nước mắm cho trẻ nhỏ.'],texture:'Điều chỉnh mịn/thô theo kỹ năng; cá phải tơi mềm và tuyệt đối không còn xương.',meal:'Trưa'},
{id:'egg-avocado',name:'Trứng chín nghiền bơ',group:'Chất béo tốt',tags:['trứng','bơ'],allergens:['trứng'],ingredients:'Trứng 1/2 quả (chín kỹ), bơ chín 25 g, sữa mẹ/sữa công thức đã pha hoặc nước đun sôi để nguội một ít nếu cần.',nutrition:'Ước tính: 90–115 kcal; protein 3–4 g; chất béo không bão hòa; choline và folate.',benefit:'Trứng cung cấp protein và choline; bơ có chất béo không bão hòa và năng lượng.',steps:['Luộc trứng đến lòng đỏ và lòng trắng chín hoàn toàn.','Nghiền mịn trứng và bơ chín.','Thêm chút chất lỏng phù hợp để đạt độ mềm mong muốn.','Nếu là lần đầu ăn trứng, cho thử lượng nhỏ riêng và theo dõi phản ứng.'],texture:'6–8 tháng nghiền mịn; lớn hơn nghiền thô hoặc miếng mềm phù hợp.',meal:'Sáng'},
{id:'tofu-carrot',name:'Đậu phụ non cà rốt',group:'Đạm thực vật',tags:['đậu phụ','cà rốt'],allergens:['đậu nành'],ingredients:'Đậu phụ non 35 g, cà rốt 20 g, gạo 15 g, dầu ăn 2 ml.',nutrition:'Ước tính: 75–95 kcal; protein 3–4 g; chất xơ khoảng 1 g; beta-carotene.',benefit:'Đậu phụ cung cấp protein thực vật; cà rốt có beta-carotene.',steps:['Nấu cháo gạo mềm.','Cà rốt hấp chín kỹ rồi nghiền/băm.','Đậu phụ hấp hoặc đun sôi nhẹ, nghiền nhỏ.','Trộn vào cháo và thêm dầu sau khi nấu.'],texture:'Mềm, ẩm; nghiền mịn ở giai đoạn đầu và tăng độ thô dần.',meal:'Trưa'},
{id:'lentil-pumpkin',name:'Súp đậu lăng bí đỏ',group:'Chất xơ và sắt',tags:['đậu lăng','bí đỏ'],allergens:[],ingredients:'Đậu lăng đỏ 15 g, bí đỏ 35 g, dầu ăn 2 ml, nước vừa đủ.',nutrition:'Ước tính: 80–100 kcal; protein 3–4 g; chất xơ 2–3 g; sắt thực vật.',benefit:'Đậu lăng có protein thực vật, sắt và chất xơ; bí đỏ bổ sung carotenoid.',steps:['Ngâm/rửa đậu lăng theo hướng dẫn bao bì, nấu đến nhừ hoàn toàn.','Bí đỏ hấp chín.','Nghiền hoặc xay cùng đậu lăng, thêm nước để đạt độ sánh.','Có thể ăn cùng nguồn vitamin C phù hợp như trái cây nghiền để hỗ trợ hấp thu sắt.'],texture:'Xay mịn ban đầu; tăng dần độ lợn cợn khi bé đã sẵn sàng.',meal:'Trưa'},
{id:'banana-oat',name:'Yến mạch chuối nghiền',group:'Bữa phụ',tags:['yến mạch','chuối'],allergens:[],ingredients:'Yến mạch 15 g, chuối chín 1/3 quả nhỏ, nước hoặc sữa mẹ/sữa công thức đã pha.',nutrition:'Ước tính: 70–90 kcal; protein 2–3 g; chất xơ 1,5–2 g; kali.',benefit:'Chuối cung cấp kali và carbohydrate; yến mạch bổ sung chất xơ.',steps:['Nấu yến mạch với nước đến mềm nhừ.','Nghiền chuối chín bằng nĩa.','Trộn chuối vào yến mạch đã nguội bớt.','Không thêm đường hoặc mật ong.'],texture:'Nghiền mịn hoặc nghiền thô; tránh miếng chuối tròn trơn gây hóc.',meal:'Bữa phụ'},
{id:'pear-yogurt',name:'Lê hấp sữa chua không đường',group:'Bữa phụ',tags:['lê','sữa chua'],allergens:['sữa'],ingredients:'Lê chín 30 g, sữa chua nguyên chất thanh trùng không đường 20–30 g.',nutrition:'Ước tính: 35–55 kcal; có chất xơ, canxi và protein; lượng tùy loại sữa chua.',benefit:'Lê cung cấp nước và chất xơ; sữa chua cung cấp canxi và protein.',steps:['Gọt vỏ lê, bỏ lõi, hấp đến mềm.','Nghiền lê; để nguội.','Trộn với sữa chua không đường đã tiệt trùng/thanh trùng.','Không dùng sữa chua có đường; sữa bò dạng thức uống không thay sữa mẹ/sữa công thức trước 12 tháng.'],texture:'Nghiền mịn hoặc lợn cợn theo kỹ năng ăn.',meal:'Bữa phụ'},
{id:'pork-spinach',name:'Cháo thịt heo rau cải bó xôi',group:'Giàu sắt',tags:['thịt heo','rau bina'],allergens:[],ingredients:'Thịt heo nạc 20 g, cải bó xôi 10 g, gạo 15 g, dầu ăn 2 ml.',nutrition:'Ước tính: 90–110 kcal; protein 5–7 g; sắt, kẽm và folate.',benefit:'Thịt heo cung cấp protein, sắt và kẽm; rau xanh bổ sung folate.',steps:['Nấu cháo gạo mềm.','Thịt heo băm nhuyễn, nấu chín kỹ.','Rau rửa nhiều lần, băm nhỏ và nấu mềm.','Trộn đều, thêm dầu ăn; không nêm muối.'],texture:'Xay/nghiền hoặc băm nhỏ tùy tháng tuổi và khả năng nhai nuốt.',meal:'Trưa'},
{id:'mungbean-pumpkin',name:'Cháo đậu xanh bí đỏ',group:'Đạm thực vật',tags:['đậu xanh','bí đỏ'],allergens:[],ingredients:'Đậu xanh cà vỏ 15 g, bí đỏ 30 g, gạo 10 g, dầu ăn 2 ml.',nutrition:'Ước tính: 80–100 kcal; protein 3–4 g; chất xơ 2 g; folate.',benefit:'Đậu xanh bổ sung protein thực vật và chất xơ; bí đỏ có beta-carotene.',steps:['Ngâm và nấu đậu xanh đến nhừ.','Nấu gạo thành cháo.','Hấp bí đỏ chín, nghiền nhỏ.','Trộn đậu, bí và cháo; đun sôi lại.'],texture:'Xay mịn lúc mới ăn dặm; tăng độ thô dần.',meal:'Sáng'},
{id:'beef-broccoli',name:'Thịt bò bông cải khoai tây',group:'Giàu sắt',tags:['thịt bò','bông cải'],allergens:[],ingredients:'Thịt bò nạc 20 g, bông cải xanh 20 g, khoai tây 25 g, dầu ăn 2 ml.',nutrition:'Ước tính: 90–115 kcal; protein 5–7 g; sắt, kẽm, vitamin C và kali.',benefit:'Sắt từ thịt bò; vitamin C từ bông cải hỗ trợ hấp thu sắt; khoai tây bổ sung năng lượng.',steps:['Hấp khoai tây và bông cải đến mềm.','Thịt bò nấu chín hoàn toàn, băm/xay.','Nghiền hoặc băm nhỏ rau củ.','Trộn cùng thịt, thêm dầu; điều chỉnh kết cấu theo tuổi.'],texture:'Mịn, nghiền thô hoặc băm nhỏ tùy kỹ năng.',meal:'Trưa'},
{id:'fish-porridge',name:'Cháo cá quả rau mồng tơi',group:'Đạm và omega-3',tags:['cá quả','rau mồng tơi'],allergens:['cá'],ingredients:'Cá quả phi lê 20 g, rau mồng tơi 10 g, gạo 15 g, dầu ăn 2 ml.',nutrition:'Ước tính: 85–105 kcal; protein 5–7 g; vitamin B12; chất xơ từ rau.',benefit:'Cá cung cấp protein và vi chất; rau mồng tơi bổ sung folate và chất xơ.',steps:['Hấp cá chín kỹ, gỡ và rà xương thật cẩn thận.','Nấu cháo gạo mềm.','Rau rửa sạch, băm nhỏ và nấu chín.','Cho cá vào cháo, đun sôi lại và thêm dầu.'],texture:'Cá tơi mềm, không xương; rau băm/xay theo khả năng ăn.',meal:'Trưa'}
,
{id:'sweetpotato-broccoli-porridge',name:'Cháo khoai lang bông cải xanh',group:'Rau củ và năng lượng',tags:['khoai lang','bông cải xanh','cháo','gạo'],allergens:[],ingredients:'Gạo tẻ 15 g, khoai lang 30 g, bông cải xanh 15 g (phần bông non), dầu ăn dành cho bé 2 ml, nước khoảng 180–220 ml tùy độ đặc.',nutrition:'Ước tính mỗi phần nhỏ: 75–95 kcal; có carbohydrate, chất xơ, beta-carotene, vitamin C và folate. Hàm lượng thực tế tùy nguyên liệu và lượng bé ăn.',benefit:'Khoai lang cung cấp năng lượng và beta-carotene; bông cải xanh bổ sung vitamin C, folate và chất xơ. Món này không có nguồn đạm đáng kể, nên luân phiên hoặc kết hợp nguồn đạm phù hợp như thịt, cá, trứng hoặc đậu phụ đã được giới thiệu an toàn.',steps:['Vo gạo, nấu với khoảng 180–220 ml nước đến khi hạt gạo nở mềm.','Khoai lang gọt vỏ, rửa sạch, cắt miếng nhỏ; hấp hoặc nấu chín mềm.','Bông cải xanh tách phần bông non, rửa kỹ, hấp/nấu chín mềm; không dùng phần thân xơ cứng.','Nghiền hoặc xay khoai lang và bông cải theo độ thô bé đang ăn; trộn vào cháo.','Đun lại cho nóng đều, để nguội đến nhiệt độ ăn; thêm 2 ml dầu ăn cho bé sau khi tắt bếp.','Kiểm tra độ sánh và nhiệt độ trước khi cho bé ăn; không thêm muối, đường hoặc nước mắm.'],texture:'6–8 tháng: nghiền mịn/đặc vừa; 9–11 tháng: nghiền thô, mềm; 12–23 tháng: băm nhỏ mềm theo kỹ năng nhai nuốt.',meal:'Trưa'},];
function renderMealPlanner(){
 const m=ageMonths(),hasBirth=!!data.baby.birth,goals=['Cân bằng đa dạng','Ưu tiên thực phẩm giàu sắt','Tăng chất xơ từ rau quả','Bữa ăn đơn giản, dễ chuẩn bị'];
 const savedGoal=data.baby.mealGoal||goals[0],avoid=data.baby.foodAvoid||'';
 if(!hasBirth)return '<div class="card form-card"><h2>🥣 Thực đơn ăn dặm 30 ngày</h2><p>Hãy nhập ngày sinh của bé trong mục Hồ sơ để xây dựng thực đơn đúng nhóm tuổi.</p><button class="primary" onclick="showTab(\'profile\')">Cập nhật hồ sơ bé</button></div>';
 if(m<6)return '<div class="card form-card"><h2>Bé '+ageText(data.baby)+'</h2><p>Chưa hiển thị thực đơn ăn dặm. Khuyến nghị chung là bắt đầu khoảng 6 tháng khi bé có dấu hiệu sẵn sàng phát triển; tiếp tục sữa mẹ hoặc sữa công thức phù hợp.</p><p class="muted">Không cho ăn dặm sớm chỉ để tăng cân. Nếu bé sinh non hoặc có vấn đề nuốt/phát triển, hãy hỏi nhân viên y tế.</p></div>';
 if(m>=24)return '<div class="card form-card"><h2>Bé '+ageText(data.baby)+'</h2><p>Thực đơn này thiết kế cho giai đoạn 6–23 tháng. Với bé từ 2 tuổi, có thể dùng bữa gia đình lành mạnh, điều chỉnh khẩu phần và kết cấu theo khả năng.</p></div>';
 const avoidTerms=avoid.toLowerCase().split(/[,;\s]+/).filter(Boolean);
 let recipes=mealRecipes.filter(r=>!avoidTerms.some(a=>a.length>2&&(r.tags.join(' ')+' '+r.name+' '+r.ingredients+' '+r.allergens.join(' ')).toLowerCase().includes(a)));
 const goal=data.baby.mealGoal||goals[0];
 if(goal==='Ưu tiên thực phẩm giàu sắt')recipes.sort((a,b)=>(b.group.includes('sắt')||b.group==='Giàu sắt'?1:0)-(a.group.includes('sắt')||a.group==='Giàu sắt'?1:0));
 if(goal==='Tăng chất xơ từ rau quả')recipes.sort((a,b)=>(b.group.includes('xơ')?1:0)-(a.group.includes('xơ')?1:0));
 if(goal==='Bữa ăn đơn giản, dễ chuẩn bị')recipes.sort((a,b)=>a.steps.length-b.steps.length);
 if(goal==='Cân bằng đa dạng')recipes.sort((a,b)=>((b.group.includes('Giàu sắt')?1:0)+(b.group.includes('Đạm')?1:0)+(b.group.includes('Bữa phụ')?1:0))-((a.group.includes('Giàu sắt')?1:0)+(a.group.includes('Đạm')?1:0)+(a.group.includes('Bữa phụ')?1:0)));
 const menu=recipes.length?recipes:mealRecipes;
 const days=Array.from({length:30},(_,i)=>{let a=menu[(i*2)%menu.length],b=menu[(i*2+3)%menu.length];return {day:i+1,a,b}});
 return '<div class="card form-card"><span class="eyebrow">THỰC ĐƠN CÁ NHÂN HÓA</span><h2>30 ngày ăn dặm cho bé '+m+' tháng</h2><p class="muted">Gợi ý theo độ tuổi, mục tiêu dinh dưỡng và thực phẩm cần tránh. Chọn từng ngày để xem nguyên liệu, dinh dưỡng ước tính và cách nấu.</p><div class="field"><label>Mục tiêu thực đơn</label><select id="mealGoal">'+goals.map(g=>'<option '+(g===savedGoal?'selected':'')+'>'+g+'</option>').join('')+'</select></div><div class="field"><label>Bé cần tránh thực phẩm nào? (nhập tên, cách nhau bằng dấu phẩy)</label><input id="foodAvoid" value="'+esc(avoid)+'" placeholder="Ví dụ: cá, trứng, sữa"></div><button class="primary" id="saveMealPrefs">Áp dụng nhu cầu của bé</button><p class="muted">Bộ lọc dựa trên từ khóa trong ghi chú hồ sơ và danh sách cần tránh; đây không phải bộ lọc dị ứng y khoa. Luôn kiểm tra toàn bộ thành phần và nguy cơ nhiễm chéo. Khẩu phần trong công thức là ví dụ tham khảo, cần bắt đầu ít và tăng theo tín hiệu đói/no.</p></div><div class="meal-guidance card form-card"><b>📌 Nguyên tắc theo tuổi</b><p>'+(m<9?'6–8 tháng: bắt đầu lượng nhỏ, thức ăn nghiền mịn/đặc vừa; tăng dần độ đặc và số bữa theo khả năng.':m<12?'9–11 tháng: tăng độ thô, thức ăn băm nhỏ mềm và tập tự xúc dưới giám sát.':'12–23 tháng: đa dạng thức ăn gia đình mềm, cắt nhỏ; tiếp tục sữa mẹ nếu có.')+'</p><p>WHO khuyến nghị 2–3 bữa/ngày ở 6–8 tháng và 3–4 bữa/ngày ở 9–23 tháng; lượng ăn tùy tín hiệu đói/no và khả năng của trẻ. Sữa mẹ/sữa công thức vẫn quan trọng.</p></div><h2>📅 Lịch món 30 ngày</h2>'+days.map(d=>'<details class="day-card"><summary><span>Ngày '+d.day+'</span><span>'+d.a.name+' · '+d.b.name+'</span><b>＋</b></summary><div class="day-content">'+recipeHTML(d.a,'Bữa 1')+recipeHTML(d.b,'Bữa 2')+'</div></details>').join('')+'<div class="card form-card"><b>⚠️ An toàn khi ăn dặm</b><p>Không thêm mật ong trước 12 tháng; tránh muối/đường thêm vào thức ăn; nấu chín kỹ thịt, cá và trứng; lọc xương; tránh thực phẩm dễ hóc (hạt nguyên, nho nguyên quả, miếng cà rốt/táo sống cứng). Bé phải ngồi thẳng và luôn có người lớn quan sát.</p><p>Thực phẩm dễ gây dị ứng như trứng, cá, sữa, đậu nành, đậu phộng… cần được giới thiệu phù hợp và theo dõi. Nếu bé có chàm nặng hoặc dị ứng đã biết, hỏi bác sĩ trước khi thử.</p><p class="muted">Dinh dưỡng từng món là ước tính tham khảo theo nguyên liệu và khẩu phần mẫu, không phải xét nghiệm hay tính toán cá thể hóa. Nguồn hướng dẫn: <a href="https://bvdkbaclieu.gov.vn/upload/1000079/20260305/703_Quyet-dinh-318-QD-BYT_1dcfa009cd.pdf" target="_blank" rel="noopener">Bộ Y tế Việt Nam – Quyết định 318/QĐ-BYT (30/01/2026)</a> · <a href="https://www.who.int/publications/i/item/9789240081864" target="_blank" rel="noopener">WHO – Hướng dẫn ăn bổ sung 6–23 tháng (2023)</a> · <a href="https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/choking-hazards.html" target="_blank" rel="noopener">CDC – Phòng tránh hóc nghẹn</a>.</p></div>';
}
function recipeHTML(r,label){return '<article class="recipe"><div class="recipe-top"><span class="badge">'+label+' · '+r.group+'</span><h3>'+r.name+'</h3></div><p><b>Nguyên liệu:</b> '+r.ingredients+'</p><p><b>Dinh dưỡng ước tính/phần:</b> '+r.nutrition+'</p><p><b>Lợi ích:</b> '+r.benefit+'</p><p><b>Kết cấu theo tuổi:</b> '+r.texture+'</p><p><b>Cách nấu:</b></p><ol>'+r.steps.map(x=>'<li>'+x+'</li>').join('')+'</ol><p class="muted"><b>Lưu ý dị ứng:</b> '+(r.allergens.length?r.allergens.join(', '):'Kiểm tra toàn bộ nguyên liệu và nguy cơ nhiễm chéo.')+'</p></article>'}


function dateISO(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function addMonthsISO(iso,months,days=0){if(!iso)return '';const [y,m,d]=iso.split('-').map(Number);const x=new Date(y,m-1,1);x.setMonth(x.getMonth()+months);const last=new Date(x.getFullYear(),x.getMonth()+1,0).getDate();x.setDate(Math.min(d,last)+days);return dateISO(x)}
function dayDiff(a,b){return Math.round((new Date(a+'T12:00:00')-new Date(b+'T12:00:00'))/86400000)}
function vaccineSchedule(){
 const birth=data.baby.birth;if(!birth)return [];
 const rows=[
 ['hepb0','Viêm gan B sơ sinh','Trong 24 giờ sau sinh','0',0,0,'Mũi sơ sinh; nếu lỡ lịch, hỏi cơ sở tiêm chủng về tiêm bù.'],
 ['bcg','BCG – phòng lao','Trong tháng đầu','1',0,0,'Tiêm sớm theo chương trình và tình trạng sức khỏe.'],
 ['combo1','5 trong 1 – mũi 1','2 tháng','2',0,0,'Thành phần bạch hầu, ho gà, uốn ván, viêm gan B, Hib.'],
 ['combo2','5 trong 1 – mũi 2','3 tháng','3',0,0,'Thông thường cách mũi trước tối thiểu khoảng 1 tháng; nhân viên y tế xác nhận.'],
 ['combo3','5 trong 1 – mũi 3','4 tháng','4',0,0,'Không tự khởi động lại cả phác đồ nếu trễ mũi.'],
 ['opv1','Bại liệt uống (bOPV) – liều 1','2 tháng','2',0,0,'Theo lịch TCMR và hướng dẫn tại địa phương.'],
 ['opv2','Bại liệt uống (bOPV) – liều 2','3 tháng','3',0,0,''],
 ['opv3','Bại liệt uống (bOPV) – liều 3','4 tháng','4',0,0,''],
 ['rota1','Rotavirus – liều 1','2 tháng','2',0,0,'Số liều và giới hạn tuổi phụ thuộc loại vắc xin; cần kiểm tra đúng sản phẩm.'],
 ['rota2','Rotavirus – liều tiếp theo','3 tháng','3',0,0,'Hoàn thành trong giới hạn tuổi của sản phẩm; không tự áp dụng lịch chung.'],
 ['pcv1','Phế cầu – liều 1','2 tháng','2',0,0,'Chương trình triển khai theo lộ trình, không phải điểm tiêm nào cũng có; lịch dịch vụ phụ thuộc loại vắc xin.'],
 ['pcv2','Phế cầu – liều tiếp theo','4 tháng','4',0,0,'Khoảng cách và số mũi phụ thuộc loại vắc xin và tuổi bắt đầu.'],
 ['ipv1','Bại liệt tiêm (IPV) – mũi 1','5 tháng','5',0,0,''],
 ['measles1','Sởi đơn – mũi 1','9 tháng','9',0,0,''],
 ['ipv2','Bại liệt tiêm (IPV) – mũi 2','9 tháng','9',0,0,''],
 ['je1','Viêm não Nhật Bản – mũi 1','12 tháng','12',0,0,'Lịch cụ thể tùy loại vắc xin đang sử dụng.'],
 ['je2','Viêm não Nhật Bản – mũi 2','Sau mũi 1 khoảng 1–2 tuần','12',14,0,'Ngày gợi ý tính từ mũi 1; điều chỉnh theo hướng dẫn của cơ sở tiêm.'],
 ['je3','Viêm não Nhật Bản – mũi 3','Khoảng 1 năm sau mũi 2','24',0,0,'Với lịch Jevax tham khảo, mũi 3 sau mũi 2 khoảng 1 năm; xác nhận theo đúng sản phẩm và cơ sở tiêm.'],
 ['dtp18','Bạch hầu – ho gà – uốn ván nhắc','18 tháng','18',0,0,'Mũi nhắc theo chương trình.'],
 ['mr18','Sởi – Rubella (MR)','18 tháng','18',0,0,'Đối chiếu mũi sởi trước đó và hướng dẫn địa phương.'],
 ['td7','Uốn ván – bạch hầu giảm liều (Td)','7 tuổi','84',0,0,'Mốc tham khảo; nhân viên y tế kiểm tra lịch đã tiêm.'],
 ['hpv9','HPV – xem xét từ 9 tuổi','Từ 9 tuổi','108',0,0,'Được đưa vào danh mục TCMR từ 01/07/2026; lịch triển khai và số liều theo hướng dẫn hiện hành, giới tính/độ tuổi và loại vắc xin.']
 ];
 const result=rows.map(r=>({id:r[0],name:r[1],age:r[2],dueDate:addMonthsISO(birth,+r[3],r[4]),note:r[6],kind:'TCMR / lịch tham khảo'}));
 const records=data.vaccineRecords||{};
 const shift=(target,source,months,days=0)=>{const item=result.find(x=>x.id===target);if(!item)return;if(records[source]?.nextDate)item.dueDate=records[source].nextDate;else if(records[source]?.actualDate)item.dueDate=addMonthsISO(records[source].actualDate,months,days)};
 shift('combo2','combo1',1);shift('combo3','combo2',1);
 shift('opv2','opv1',1);shift('opv3','opv2',1);
 shift('rota2','rota1',1);shift('pcv2','pcv1',2);
 shift('je2','je1',0,7);shift('je3','je2',12,0);
 return result;
}

function renderHomeReminders(){
 if(!data.baby.birth)return 'Cập nhật ngày sinh trong Hồ sơ để tính ngày tiêm gợi ý.';
 const pending=[...vaccineSchedule(),...(data.customVaccines||[])].filter(x=>!data.vaccineRecords?.[x.id]?.actualDate&&!data.vaccineRecords?.[x.id]?.legacyDone).sort((a,b)=>dayDiff(a.dueDate,today)-dayDiff(b.dueDate,today));
 if(!pending.length)return '🎉 Các mũi trong lịch tham khảo đã được ghi nhận.';
 return pending.slice(0,4).map(x=>{const d=dayDiff(x.dueDate,today),label=d<0?'Quá ngày gợi ý '+Math.abs(d)+' ngày':d===0?'Đến ngày gợi ý':'Còn '+d+' ngày';return '<div class="record"><div><b>'+esc(x.name)+'</b><small>'+fmtDate(x.dueDate)+'</small></div><span class="badge">'+label+'</span></div>'}).join('');
}
function renderVaccines(){
 if(!data.baby.birth)return '<div class="card form-card"><h2>💉 Sổ tiêm chủng của bé</h2><p>Hãy nhập ngày sinh trong Hồ sơ để ứng dụng tính ngày tiêm gợi ý.</p><button class="primary" onclick="showTab(\'profile\')">Cập nhật ngày sinh</button></div>';
 if(!data.vaccineRecords){
  data.vaccineRecords={};
  const legacyMap={0:['hepb0'],1:['bcg'],2:['combo1'],3:['combo2'],4:['combo3'],5:['opv1','opv2','opv3','ipv1','ipv2'],6:['pcv1','pcv2'],7:['rota1','rota2'],8:['measles1'],9:['mr18'],10:['je1','je2','je3'],14:['hpv9']};
  (Array.isArray(data.vaccines)?data.vaccines:[]).forEach(i=>(legacyMap[i]||[]).forEach(id=>data.vaccineRecords[id]={legacyDone:true}));
  data.vaccineMigrationDone=true;save();
 }
 const schedule=vaccineSchedule();
 const custom=data.customVaccines||[];
 const all=[...schedule,...custom.map(x=>({...x,age:'Lịch do gia đình thêm',note:'Ngày dự kiến do bạn nhập.',kind:'Tùy chỉnh'}))];
 const age=ageMonths();
 const suggestions=[
  {min:6,max:240,name:'Cúm mùa',detail:'Trao đổi tiêm nhắc hằng năm; trẻ nhỏ lần đầu tiêm có thể cần 2 liều theo tuổi và tiền sử.'},
  {min:12,max:240,name:'Sởi – quai bị – Rubella (MMR)',detail:'Kiểm tra đã đủ 2 liều/chưa; có thể cần tiêm bù nếu thiếu.'},
  {min:12,max:240,name:'Thủy đậu',detail:'Xem xét nếu chưa mắc/chưa tiêm đủ; số liều và khoảng cách tùy tuổi, sản phẩm.'},
  {min:12,max:240,name:'Viêm gan A',detail:'Xem xét nếu chưa có miễn dịch; lịch nhiều liều phụ thuộc loại vắc xin.'},
  {min:6,max:240,name:'Não mô cầu B / ACWY',detail:'Cân nhắc theo độ tuổi, nguy cơ, loại vắc xin và tình hình dịch; lịch khác nhau theo sản phẩm.'},
  {min:108,max:179,name:'HPV (9–14 tuổi)',detail:'Nên trao đổi tiêm sớm trong nhóm tuổi; số liều theo hướng dẫn hiện hành và tình trạng miễn dịch.'},
  {min:180,max:239,name:'HPV (15–19 tuổi)',detail:'Nếu bắt đầu từ 15 tuổi có thể cần phác đồ nhiều liều; cơ sở tiêm xác định theo sản phẩm.'},
  {min:132,max:180,name:'Tdap / Td tuổi vị thành niên',detail:'Rà soát mũi nhắc bạch hầu – ho gà – uốn ván và lịch tiêm trước đó.'}
 ].filter(x=>age>=x.min&&age<=x.max);
 const suggestionHtml=suggestions.length?'<div class="card form-card"><h2>🌟 Vắc xin bổ sung nên rà soát</h2><p class="muted">Đây là danh sách để trao đổi với bác sĩ/cơ sở tiêm chủng, không phải lịch bắt buộc cho mọi trẻ.</p>'+suggestions.map(x=>'<div class="record"><div><b>'+x.name+'</b><small>'+x.detail+'</small></div></div>').join('')+'</div>':'';

 const completed=all.filter(x=>data.vaccineRecords[x.id]?.actualDate||data.vaccineRecords[x.id]?.legacyDone).length;
 const due=all.filter(x=>{const a=data.vaccineRecords[x.id]?.actualDate,d=dayDiff(x.dueDate,today);return !a&&!data.vaccineRecords[x.id]?.legacyDone&&d>=0&&d<=30}).length;
 const card=x=>{
  const r=data.vaccineRecords[x.id]||{},actual=r.actualDate||'',d=dayDiff(x.dueDate,today);
  const status=actual?'Đã tiêm':r.legacyDone?'Đã đánh dấu trước đây':d<0?'Đã quá ngày dự kiến':d<=30?'Sắp đến lịch':'Chưa đến lịch';
  const color=actual?'#23865b':d<0?'#c45c54':d<=30?'#b7791f':'#8586d8';
  return '<article class="vax-card" data-vax-card="'+esc(x.id)+'"><div class="vax-head"><span class="vax-age">'+esc(x.age)+'</span><span class="badge" style="color:'+color+'">'+status+'</span></div><h3>'+esc(x.name)+'</h3><div class="vax-date"><div><small>Ngày tiêm gợi ý</small><b>'+fmtDate(x.dueDate)+'</b></div><div><small>Ngày đã tiêm thực tế</small><b>'+(actual?fmtDate(actual):(r.legacyDone?'Đã tích trước đây – chưa có ngày':'Chưa ghi nhận'))+'</b></div></div><span class="vax-status">'+esc(x.kind)+' · '+esc(x.note||'')+'</span><details><summary class="vax-status">Ghi / sửa thông tin mũi tiêm</summary><div class="field"><label>Ngày đã tiêm</label><input class="vax-note" type="date" name="actualDate" value="'+esc(actual)+'"></div><div class="field"><label>Tên thương mại / loại vắc xin</label><input class="vax-note" name="product" value="'+esc(r.product||'')+'" placeholder="Ví dụ: tên trên sổ tiêm"></div><div class="field"><label>Số lô (nếu có)</label><input class="vax-note" name="lot" value="'+esc(r.lot||'')+'"></div><div class="field"><label>Cơ sở tiêm</label><input class="vax-note" name="facility" value="'+esc(r.facility||'')+'"></div><div class="field"><label>Ngày hẹn mũi tiếp theo (nếu cơ sở tiêm ghi)</label><input class="vax-note" type="date" name="nextDate" value="'+esc(r.nextDate||'')+'"></div><div class="field"><label>Phản ứng sau tiêm / ghi chú</label><textarea class="vax-note" name="note" rows="2">'+esc(r.note||'')+'</textarea></div><button type="button" class="primary" data-vax-save="'+esc(x.id)+'">Lưu mũi tiêm</button></details></article>';
 };
 return '<div class="card form-card"><span class="eyebrow">SỔ TIÊM CHỦNG CÁ NHÂN</span><h2>💉 Lịch tiêm của '+esc(data.baby.name||'bé')+'</h2><p class="muted">Ngày sinh: '+fmtDate(data.baby.birth)+'. Ngày gợi ý được tính từ ngày sinh; khi đã có sổ tiêm, hãy nhập ngày thực tế và ngày hẹn do cơ sở tiêm xác nhận.</p><div class="vax-progress"><b>Đã ghi nhận '+completed+'/'+all.length+' mũi · '+due+' mũi đến hạn trong 30 ngày</b><div><span style="width:'+(all.length?completed/all.length*100:0)+'%"></span></div></div><button class="primary" id="enableVaxNotice">🔔 Bật thông báo nhắc lịch</button><p class="muted">Ứng dụng kiểm tra lịch khi được mở. Thông báo trên iPhone thường yêu cầu thêm ứng dụng vào Màn hình chính và cấp quyền; nếu ứng dụng đóng hoàn toàn, thông báo tự động có thể không chạy nếu chưa có máy chủ gửi push.</p></div><h2>📅 Lịch tiêm theo tuổi</h2><details class="card form-card vax-schedule-fold"><summary><span>📋 Xem danh sách mũi tiêm</span><small>'+all.length+' mũi · Chạm để mở / thu gọn</small></summary><div class="vax-schedule-list">'+all.map(card).join('')+'</div></details>'+(suggestionHtml?'<details class="card form-card vax-suggestion-fold"><summary><span>🌟 Vắc xin bổ sung nên rà soát</span><small>Chỉ mở khi cần tham khảo</small></summary>'+suggestionHtml+'</details>':'')+'<div class="card form-card"><h2>➕ Thêm lịch tiêm riêng</h2><div class="field"><label>Tên vắc xin / mũi tiêm</label><input id="customVaxName" placeholder="Ví dụ: Cúm mùa, thủy đậu, viêm gan A..."></div><div class="field"><label>Ngày dự kiến / ngày hẹn</label><input id="customVaxDate" type="date"></div><button class="primary" id="addCustomVax">Thêm vào sổ tiêm</button></div><div class="card form-card"><b>⚠️ Lưu ý quan trọng</b><p>Lịch trên là mốc tham khảo, không phải chỉ định tiêm. Thông tư 13/2026/TT-BYT có hiệu lực từ 01/07/2026 quy định hoạt động tiêm chủng và đưa HPV vào danh mục bắt buộc; lịch cụ thể cần theo hướng dẫn chuyên môn, loại vắc xin, tuổi, tiền sử và tình hình triển khai tại địa phương. Mũi phế cầu/HPV trong chương trình có thể triển khai theo lộ trình.</p><p>Không tự tiêm bù hoặc tự rút ngắn khoảng cách. Nếu trễ lịch, mang sổ tiêm đến cơ sở tiêm chủng để lập lịch bù; nhiều phác đồ không cần tiêm lại từ đầu. Lưu cả tên vắc xin, ngày tiêm, số lô, cơ sở tiêm và phản ứng sau tiêm.</p><p class="muted">Nguồn: <a href="https://vbpl.moj.gov.vn/TW/Pages/vanban.aspx?cqbh=50&dvid=13" target="_blank" rel="noopener">Cơ sở dữ liệu văn bản Bộ Y tế – Thông tư 13/2026/TT-BYT</a> · <a href="https://yhdp.vn/cam-nang/lich-tiem-chung-mo-rong-2026" target="_blank" rel="noopener">Y học dự phòng – lịch TCMR và tiêm bù tham khảo 2026</a> · <a href="https://vnvc.vn/en/vaccination-schedule-children/" target="_blank" rel="noopener">VNVC – lịch tiêm và các loại vắc xin dịch vụ</a>.</p></div>';
}
function checkVaccineNotifications(){
 if(!('Notification'in window)||Notification.permission!=='granted'||!data.baby.birth)return;
 const due=[...vaccineSchedule(),...(data.customVaccines||[])].filter(x=>!data.vaccineRecords?.[x.id]?.actualDate&&!data.vaccineRecords?.[x.id]?.legacyDone).filter(x=>{const n=dayDiff(x.dueDate,today);return n>=0&&n<=7});
 if(!due.length)return;
 const last=data.vaxNoticeDate||'';if(last===today)return;
 data.vaxNoticeDate=today;save();
 const title='BabyCare AI – nhắc lịch tiêm';
 const body=due.slice(0,3).map(x=>x.name+' ('+fmtDate(x.dueDate)+')').join('; ');
 if(navigator.serviceWorker?.ready)navigator.serviceWorker.ready.then(reg=>reg.showNotification(title,{body,icon:'/icon.svg',tag:'baby-vaccine-'+today})).catch(()=>{});
 else try{new Notification(title,{body})}catch(e){}
}

function ageMonths(){if(!data.baby.birth)return 0;let b=new Date(data.baby.birth),n=new Date();return Math.max(0,(n.getFullYear()-b.getFullYear())*12+n.getMonth()-b.getMonth())}
document.querySelectorAll('.nav-item').forEach(b=>b.onclick=()=>showTab(b.dataset.tab));$('#profileBtn').onclick=()=>showTab('profile');$('#viewAll').onclick=()=>showTab('tracking');
function buildBabycareAIContext(){
 const cutoff=new Date();cutoff.setDate(cutoff.getDate()-29);const from=cutoff.getFullYear()+'-'+String(cutoff.getMonth()+1).padStart(2,'0')+'-'+String(cutoff.getDate()).padStart(2,'0');
 const rows=(data.entries||[]).filter(x=>x.date>=from).sort((a,b)=>(a.date||'').localeCompare(b.date||''));
 const byType=t=>rows.filter(x=>x.type===t),feed=byType('feeding'),sleep=byType('sleep'),meals=byType('meal'),growth=byType('growth');
 const sum=a=>a.reduce((s,x)=>s+(Number(x.amount)||0),0),daily={};
 rows.forEach(x=>{const d=daily[x.date]||(daily[x.date]={date:x.date,milkMl:0,sleepMinutes:0,mealCount:0,records:0});d.records++;if(x.type==='feeding')d.milkMl+=Number(x.amount)||0;if(x.type==='sleep')d.sleepMinutes+=Number(x.duration)||0;if(x.type==='meal')d.mealCount++});
 const todayRows=rows.filter(x=>x.date===today);const waterToday=(data.water||[]).filter(x=>x.date===today);return {profile:{name:data.baby?.name||'',birthDate:data.baby?.birth||'',sex:data.baby?.sex||'',notes:data.baby?.notes||''},period:{from,to:today,days:30},todaySummary:{date:today,feedingMl:todayRows.filter(x=>x.type==='feeding').reduce((s,x)=>s+(Number(x.amount)||0),0),feedingCount:todayRows.filter(x=>x.type==='feeding').length,sleepMinutes:todayRows.filter(x=>x.type==='sleep').reduce((s,x)=>s+(Number(x.duration)||0),0),sleepCount:todayRows.filter(x=>x.type==='sleep').length,mealCount:todayRows.filter(x=>x.type==='meal').length,meals:todayRows.filter(x=>x.type==='meal').map(x=>({food:x.food||x.title,amount:x.amount||'',time:x.time||'',note:x.note||''})),waterMl:waterToday.reduce((s,x)=>s+(Number(x.amount)||0),0),waterRecords:waterToday.length,records:todayRows.map(x=>({type:x.type,title:x.title||'',amount:x.amount||'',duration:x.duration||0,time:x.time||'',note:x.note||''}))},
 totals:{feedingRecords:feed.length,milkMl:sum(feed),sleepRecords:sleep.length,sleepHours:Number((sleep.reduce((s,x)=>s+(Number(x.duration)||0),0)/60).toFixed(1)),mealRecords:meals.length,growthRecords:growth.length},
 daily:Object.values(daily).slice(-30),recentEntries:rows.slice(-35).map(x=>({date:x.date,type:x.type,title:x.title||'',amount:x.amount??'',durationMinutes:x.duration??'',weightKg:x.weight??'',lengthCm:x.height??'',headCm:x.head??'',note:x.note||''})),
 waterRecords:(data.water||[]).slice(-20),recentHealth:(data.health||[]).slice(-12),medicines:(data.medicines||[]).slice(-8),
 vaccineSchedule:[...vaccineSchedule(),...(data.customVaccines||[])].map(v=>({id:v.id,name:v.name,age:v.age||'',dueDate:v.dueDate||'',kind:v.kind||''})),
 vaccineRecords:Object.entries(data.vaccineRecords||{}).slice(0,50).map(([id,v])=>({id,actualDate:v.actualDate||'',nextDate:v.nextDate||'',product:v.product||'',lot:v.lot||'',facility:v.facility||'',note:v.note||''})),
 upcomingReminders:(data.reminders||[]).filter(x=>!x.done&&x.date>=today).slice(0,12),
 dataLimitations:'Chỉ phản ánh thông tin gia đình đã ghi. Ngày không có ghi nhận không đồng nghĩa bé không ăn, ngủ hoặc uống sữa.'};
}
let chatOpen=false,bc53VoiceMode=false,bc53Recognition=null,bc53Listening=false;
function bc53VoiceStatus(message){const el=$('#bc53VoiceStatus');if(el)el.textContent=message}
function bc53StopListening(){if(bc53Recognition){try{bc53Recognition.stop()}catch(_){}}bc53Listening=false;$('#voiceFab')?.classList.remove('listening');$('#voiceFab')?.setAttribute('aria-label','Bật trợ lý giọng nói')}
function bc53StartListening(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){toast('Trình duyệt chưa hỗ trợ nhận diện giọng nói. Bạn vẫn có thể nhập tin nhắn.');return}
 if(!chatOpen)$('#chatFab').click();
 if(bc53Listening){bc53StopListening();bc53VoiceStatus('Đã dừng nghe.');return}
 try{
  bc53Recognition=new SR();bc53Recognition.lang='vi-VN';bc53Recognition.interimResults=false;bc53Recognition.maxAlternatives=1;
  bc53VoiceMode=true;bc53Listening=true;$('#voiceFab')?.classList.add('listening');$('#voiceFab')?.setAttribute('aria-label','Dừng nghe');bc53VoiceStatus('Đang nghe… Hãy nói câu hỏi của bạn.');
  bc53Recognition.onresult=e=>{const spoken=e.results?.[0]?.[0]?.transcript||'';const input=$('#chatInput');if(input){input.value=spoken;bc53VoiceStatus('Đã nhận: '+spoken);$('#chatForm').requestSubmit()}};
  bc53Recognition.onerror=e=>{bc53VoiceStatus('Không nhận được giọng nói ('+e.error+'). Bạn có thể thử lại hoặc nhập chữ.');bc53StopListening()};
  bc53Recognition.onend=()=>{bc53Listening=false;$('#voiceFab')?.classList.remove('listening');$('#voiceFab')?.setAttribute('aria-label','Bật trợ lý giọng nói')};
  bc53Recognition.start();
 }catch(_){bc53StopListening();toast('Không bật được micro. Hãy kiểm tra quyền micro của trình duyệt.')}
}
$('#voiceFab')?.addEventListener('click',bc53StartListening);
$('#chatFab').onclick=()=>{if(chatOpen){$('.chat-panel')?.remove();chatOpen=false;return}chatOpen=true;let p=document.createElement('div');p.className='chat-panel';p.innerHTML='<div class="chat-head"><b>💗 BabyCare AI</b><button class="icon-btn" id="chatClose">✕</button></div><div id="bc53VoiceStatus" class="bc53-voice-status">Bạn có thể nhấn nút micro nổi để hỏi bằng giọng nói.</div><div class="chat-log" id="chatLog"><div class="bubble ai">Xin chào! Mình có thể hỗ trợ bạn tìm hiểu về chăm sóc bé. Bạn muốn hỏi điều gì?</div></div><form class="chat-form" id="chatForm"><input id="chatInput" placeholder="Nhập câu hỏi..." required><button>Gửi</button></form>';document.body.append(p);$('#chatClose').onclick=()=>{bc53StopListening();if('speechSynthesis'in window)speechSynthesis.cancel();p.remove();chatOpen=false};$('#chatForm').onsubmit=sendChat};
async function sendChat(e){e.preventDefault();let input=$('#chatInput'),msg=input.value.trim();if(!msg)return;let log=$('#chatLog');log.insertAdjacentHTML('beforeend','<div class="bubble user">'+esc(msg)+'</div>');input.value='';let wait=document.createElement('div');wait.className='bubble ai';wait.textContent='BabyCare AI đang phân tích nhật ký…';log.append(wait);log.scrollTop=log.scrollHeight;try{let r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:msg,history:data.chat.slice(-8),context:buildBabycareAIContext()})});let j=await r.json();if(!r.ok)throw Error(j.error||'Không kết nối được AI');wait.textContent=j.reply;if(bc53VoiceMode&&'speechSynthesis'in window){speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(j.reply);utterance.lang='vi-VN';utterance.rate=1;utterance.onend=()=>{bc53VoiceMode=false;bc53VoiceStatus('Đã trả lời. Nhấn micro để hỏi tiếp.')};speechSynthesis.speak(utterance);bc53VoiceStatus('BabyCare AI đang trả lời bằng giọng nói…')}data.chat.push({role:'user',text:msg},{role:'assistant',text:j.reply});data.chat=data.chat.slice(-40);save()}catch(err){wait.textContent='Chưa kết nối được AI: '+err.message+'\\nKiểm tra Workers AI binding tên AI trong Cloudflare Pages hoặc GEMINI_API_KEY.';bc53VoiceMode=false;bc53VoiceStatus('Chưa kết nối được AI. Bạn có thể thử lại.')}log.scrollTop=log.scrollHeight}
window.babycareAIContext=buildBabycareAIContext;
window.babycareAskAI=prompt=>{if(!chatOpen)$('#chatFab').click();setTimeout(()=>{const i=$('#chatInput');if(i){i.value=prompt;i.focus();$('#chatForm').requestSubmit()}},120)};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));refresh();checkVaccineNotifications();