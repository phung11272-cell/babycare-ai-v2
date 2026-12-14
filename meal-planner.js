/* BabyCare AI 3.4 – adaptive 30-day complementary feeding planner */
(function(){
  const mealDate=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const mealEsc=s=>typeof esc==='function'?esc(s):String(s??'');
  const mealDayLabel=iso=>new Date(iso+'T00:00:00').toLocaleDateString('vi-VN',{weekday:'short',day:'2-digit',month:'2-digit'});
  const mealSlots=m=>m<9?['Bữa sáng','Bữa trưa']:['Bữa sáng','Bữa trưa','Bữa tối'];
  const mealSlotRecipe=(recipes,day,slot)=>{
    const preferred=slot===0?['Sáng','Bữa phụ']:slot===1?['Trưa']:['Trưa','Bữa phụ'];
    const pool=recipes.filter(r=>preferred.includes(r.meal));
    const list=pool.length?pool:recipes;
    return list[(day*2+slot*3)%list.length];
  };
  function mealReadiness(){
    const birth=data.baby.birth, six=new Date(birth+'T00:00:00');six.setMonth(six.getMonth()+6);
    const diff=Math.max(0,Math.ceil((six-new Date())/86400000));
    const signs=['Bé giữ đầu và cổ vững','Bé ngồi thẳng khi được hỗ trợ','Bé phối hợp mắt – tay – miệng để đưa thức ăn vào miệng','Bé có thể nuốt thức ăn thay vì đẩy hết ra ngoài'];
    return '<section class="card form-card meal-readiness"><span class="eyebrow">CHUẨN BỊ ĂN DẶM</span><h2>🥣 Bé hiện '+ageText(data.baby)+'</h2><div class="meal-countdown">'+(diff?('Còn khoảng <b>'+diff+' ngày</b> đến mốc 6 tháng'):'Bé đã đến mốc 6 tháng')+'</div><p>WHO khuyến nghị bắt đầu thức ăn bổ sung khoảng 6 tháng, đồng thời tiếp tục sữa mẹ hoặc sữa công thức. Ngoài tuổi, cần đánh giá khả năng sẵn sàng phát triển của bé.</p><h3>Dấu hiệu sẵn sàng cần quan sát</h3>'+signs.map(x=>'<div class="meal-checkline">• '+x+'</div>').join('')+'<p class="muted">Đây là danh sách quan sát, không phải bài kiểm tra tự chẩn đoán. Nếu bé sinh non, có khó khăn nuốt hoặc vấn đề phát triển, hỏi bác sĩ trước khi bắt đầu. Không cần cho ăn sớm để tập trước mốc tuổi.</p><button class="secondary" type="button" onclick="showTab(\'profile\')">Kiểm tra hồ sơ bé</button></section><section class="card form-card"><h3>💗 Trong lúc chờ</h3><p class="muted">Tiếp tục sữa mẹ/sữa công thức phù hợp; không thay sữa bằng nước, nước trái cây hoặc thức ăn đặc. Chuẩn bị ghế ăn chắc chắn, thìa nhỏ và kế hoạch thực phẩm an toàn.</p></section>';
  }
  function mealTrialSection(){
    const trials=[...(data.foodTrials||[])].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
    const reactionLabel={'none':'Không ghi nhận phản ứng','mild':'Có biểu hiện nhẹ – cần theo dõi / hỏi nhân viên y tế','suspected':'Nghi ngờ phản ứng – ngừng món đó và liên hệ nhân viên y tế'};
    return '<section class="card form-card meal-trials"><span class="eyebrow">THEO DÕI THỰC PHẨM MỚI</span><h3>🧪 Nhật ký thử món / thực phẩm dễ gây dị ứng</h3><p class="muted">Ghi tên thực phẩm, ngày thử và biểu hiện quan sát được. Khi thử thực phẩm mới, cho lượng phù hợp, từng loại riêng để dễ nhận biết phản ứng; không tự thử tại nhà nếu bé từng dị ứng hoặc có nguy cơ cao mà chưa được bác sĩ hướng dẫn.</p><div class="field"><label>Thực phẩm đã thử</label><input id="foodTrialName" placeholder="Ví dụ: trứng chín, cá, sữa chua..."></div><div class="row"><div class="field"><label>Ngày thử</label><input id="foodTrialDate" type="date" value="'+mealDate(new Date())+'"></div><div class="field"><label>Quan sát</label><select id="foodTrialReaction"><option value="none">Không ghi nhận phản ứng</option><option value="mild">Có biểu hiện nhẹ</option><option value="suspected">Nghi ngờ phản ứng</option></select></div></div><div class="field"><label>Ghi chú / thời điểm / biểu hiện</label><textarea id="foodTrialNote" rows="2" placeholder="Ghi biểu hiện, thời điểm xuất hiện và lượng đã ăn..."></textarea></div><button class="primary" id="saveFoodTrial" type="button">Lưu nhật ký thực phẩm</button><h3>📋 Lịch sử đã thử</h3>'+(trials.length?trials.map(t=>'<div class="record"><div><b>'+mealEsc(t.food)+'</b><small>'+mealEsc(t.date)+' · '+mealEsc(reactionLabel[t.reaction]||t.reaction)+'<br>'+mealEsc(t.note||'')+'</small></div></div>').join(''):'<p class="muted">Chưa có thực phẩm nào được ghi nhận.</p>')+'<p class="muted">Nếu bé khó thở, khò khè, sưng môi/lưỡi/họng, lừ đừ hoặc có dấu hiệu phản ứng nặng, gọi cấp cứu ngay (115 tại Việt Nam). Nhật ký không thay thế chẩn đoán dị ứng.</p></section>';
  }
  const mealStageOptions=[{id:'6-8',label:'6–8 tháng',min:6,max:8,meals:2},{id:'9-11',label:'9–11 tháng',min:9,max:11,meals:3},{id:'12-23',label:'12–23 tháng',min:12,max:23,meals:3}];
  const mealPhoto=r=>{const s=(r.name+' '+(r.group||'')+' '+(r.tags||[]).join(' ')).toLocaleLowerCase('vi');let id='photo-1547592180-85f173990554';if(/cá|salmon|hồi|tôm/.test(s))id='photo-1519708227418-c8fd9a32b7a2';else if(/trứng|egg/.test(s))id='photo-1525351484163-7529414344d8';else if(/bơ|chuối|xoài|lê|táo|trái cây|hoa quả|sữa chua/.test(s))id='photo-1490645935967-10de6ba17061';else if(/rau|bí đỏ|khoai|bông cải|cà rốt|đậu/.test(s))id='photo-1512621776951-a57141f2eefd';else if(/gà|bò|thịt|cháo|yến mạch|gạo/.test(s))id='photo-1547592180-85f173990554';return 'https://images.unsplash.com/'+id+'?auto=format&fit=crop&w=900&q=78'};
  const mealRecipeWithPhoto=(r,label)=>'<div class="meal-photo-wrap"><img class="meal-recipe-photo" src="'+mealPhoto(r)+'" alt="Ảnh minh họa '+mealEsc(r.name)+'" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src=\'/food-placeholder.svg\'"><small>Ảnh minh họa · '+mealEsc(r.group||'Món ăn')+'</small></div>'+recipeHTML(r,label);

  const mealSearchNormalize=s=>String(s||'').toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  function mealSearchHtml(query){
    const q=mealSearchNormalize(query);
    if(!q)return '<p class="muted">Nhập tên món hoặc nguyên liệu, ví dụ: cháo khoai lang bông cải xanh.</p>';
    const terms=q.split(' ').filter(x=>x.length>1);
    const matches=mealRecipes.map(r=>{const hay=mealSearchNormalize([r.name,r.group,(r.tags||[]).join(' '),r.ingredients].join(' '));const score=terms.reduce((n,t)=>n+(hay.includes(t)?1:0),0);return {r,score}}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,12);
    if(!matches.length)return '<p class="muted">Chưa tìm thấy món phù hợp. Thử tìm bằng tên nguyên liệu, ví dụ: khoai lang, bông cải, cá hồi hoặc thịt bò.</p>';
    return '<p class="meal-search-count">Tìm thấy '+matches.length+' món phù hợp</p>'+matches.map(x=>'<details class="meal-search-result"><summary><span>'+mealEsc(x.r.name)+'</span><b>＋</b></summary><div class="meal-search-body">'+mealRecipeWithPhoto(x.r,'Kết quả tìm kiếm')+'</div></details>').join('');
  }
  window.renderMealPlanner=function(){
    const m=ageMonths(),hasBirth=!!data.baby.birth;
    if(!hasBirth)return '<div class="card form-card"><h2>🥣 Thực đơn ăn dặm 30 ngày</h2><p>Hãy nhập ngày sinh và giới tính trong Hồ sơ để cá nhân hóa theo tuổi.</p><button class="primary" onclick="showTab(\'profile\')">Cập nhật hồ sơ bé</button></div>';
    if(m>=24)return '<div class="card form-card"><h2>Bé '+ageText(data.baby)+'</h2><p>Giai đoạn này nên chuyển sang bữa ăn gia đình đa dạng, cân đối, điều chỉnh kết cấu và khẩu phần theo khả năng. Phần thực đơn 6–23 tháng không áp dụng cho bé từ 2 tuổi.</p></div>';
    const goals=['Cân bằng đa dạng','Ưu tiên thực phẩm giàu sắt','Tăng chất xơ từ rau quả','Bữa ăn đơn giản, dễ chuẩn bị'];
    const defaultStage=m<9?'6-8':m<12?'9-11':'12-23';
    const stage=mealStageOptions.find(x=>x.id===(data.baby.mealAgeStage||defaultStage))||mealStageOptions.find(x=>x.id===defaultStage);
    const stageIndex=mealStageOptions.findIndex(x=>x.id===stage.id);
    const goal=data.baby.mealGoal||goals[0],avoid=data.baby.foodAvoid||'';
    const avoidTerms=avoid.toLocaleLowerCase('vi').split(/[,;]+/).map(x=>x.trim()).filter(x=>x.length>1);
    let recipes=mealRecipes.filter(r=>!avoidTerms.some(a=>(r.tags.join(' ')+' '+r.name+' '+r.ingredients+' '+r.allergens.join(' ')).toLocaleLowerCase('vi').includes(a)));
    if(goal==='Ưu tiên thực phẩm giàu sắt')recipes.sort((a,b)=>Number(/sắt|bò|đạm/i.test(b.group+' '+b.name))-Number(/sắt|bò|đạm/i.test(a.group+' '+a.name)));
    if(goal==='Tăng chất xơ từ rau quả')recipes.sort((a,b)=>Number(/xơ|rau|đậu|quả/i.test(b.group+' '+b.name))-Number(/xơ|rau|đậu|quả/i.test(a.group+' '+a.name)));
    if(goal==='Bữa ăn đơn giản, dễ chuẩn bị')recipes.sort((a,b)=>a.steps.length-b.steps.length);
    if(!recipes.length)return '<div class="card form-card"><h2>Chưa có món phù hợp bộ lọc</h2><p>Danh sách cần tránh đang loại bỏ tất cả món hiện có. Hãy kiểm tra lại từ khóa; ứng dụng không tự đưa món bị loại trở lại thực đơn.</p><button class="secondary" onclick="data.baby.foodAvoid=\'\';save();showTab(\'menu\')">Xóa bộ lọc thực phẩm tránh</button></div>';
    const slots=stage.meals===2?['Bữa sáng','Bữa trưa']:['Bữa sáng','Bữa trưa','Bữa tối'],start=new Date();start.setHours(0,0,0,0);
    const days=Array.from({length:30},(_,i)=>{
      const date=new Date(start);date.setDate(start.getDate()+i);const iso=mealDate(date);
      const meals=slots.map((label,slot)=>({label,recipe:mealSlotRecipe(recipes,i,slot),slot}));
      return {date:iso,meals};
    });
    const done=data.mealPlanLog||{};
    const completed=days.reduce((n,d)=>n+d.meals.filter(x=>done[d.date]?.[x.slot]?.done).length,0);
    const total=days.reduce((n,d)=>n+d.meals.length,0);
    const ageGuide=m<9?'6–8 tháng: bắt đầu lượng nhỏ, thức ăn nghiền mịn/đặc vừa; tăng dần kết cấu theo kỹ năng.':m<12?'9–11 tháng: tăng độ thô, thức ăn băm nhỏ mềm và tập tự xúc dưới giám sát.':'12–23 tháng: đa dạng thức ăn gia đình mềm, cắt nhỏ; có thể thêm 1–2 bữa phụ lành mạnh theo nhu cầu.';
    const dayHtml=days.map((d,i)=>'<details class="day-card meal-day"><summary><span>'+mealEsc(mealDayLabel(d.date))+'</span><span>'+d.meals.map(x=>x.recipe.name).join(' · ')+'</span><b>＋</b></summary><div class="day-content">'+d.meals.map(x=>{
      const log=done[d.date]?.[x.slot]||{};
      return '<div class="meal-slot"><div class="meal-slot-head"><b>'+mealEsc(x.label)+'</b><label class="meal-done"><input type="checkbox" data-meal-done="1" data-date="'+d.date+'" data-slot="'+x.slot+'" '+(log.done?'checked':'')+'> Đã ăn</label></div>'+mealRecipeWithPhoto(x.recipe,x.label)+'<div class="meal-amount"><label>Lượng bé ăn (g/ml, tùy món)</label><input type="number" min="0" step="1" inputmode="decimal" placeholder="Nhập nếu muốn theo dõi" value="'+mealEsc(log.amount||'')+'" data-meal-amount="1" data-date="'+d.date+'" data-slot="'+x.slot+'"></div></div>';
    }).join('')+'</div></details>').join('');
    return (m<6?mealReadiness():'')+'<section class="card form-card meal-search-card"><span class="eyebrow">TRA CỨU CÔNG THỨC</span><h3>🔎 Tìm món ăn cho bé</h3><p class="muted">Tìm theo tên món hoặc nguyên liệu. Mỗi kết quả có định lượng, ảnh minh họa và cách nấu.</p><input id="mealSearchInput" type="search" autocomplete="off" placeholder="Ví dụ: cháo khoai lang bông cải xanh"><div id="mealSearchResults" class="meal-search-results"><p class="muted">Gợi ý: khoai lang, bông cải xanh, cá hồi, thịt bò, trứng…</p></div></section><section class="card form-card"><span class="eyebrow">BABYCARE AI 5.5 · THỰC ĐƠN THÔNG MINH CÓ HÌNH ẢNH</span><h2>🥗 Thực đơn 30 ngày · '+stage.label+'</h2><p class="muted">Bé hiện '+m+' tháng. Chọn giai đoạn để xem thực đơn, kết cấu và số bữa phù hợp; mỗi món có ảnh minh họa, nguyên liệu, dinh dưỡng ước tính và cách nấu.</p><div class="field"><label>Chọn độ tuổi thực đơn</label><select id="mealAgeStage">'+mealStageOptions.map(x=>'<option value="'+x.id+'" '+(x.id===stage.id?'selected':'')+'>'+x.label+' · '+x.meals+' bữa chính/ngày</option>').join('')+'</select></div>'+(stage.min>m?'<p class="muted">ℹ️ Đây là thực đơn tham khảo cho giai đoạn sắp tới; chưa áp dụng ngay cho bé '+m+' tháng. Chỉ chuyển giai đoạn khi bé đạt tuổi và kỹ năng ăn phù hợp.</p>':'')+'<div class="meal-progress"><b>'+completed+'/'+total+' bữa đã đánh dấu</b><div><i style="width:'+(total?completed/total*100:0)+'%"></i></div></div><div class="field"><label>Mục tiêu thực đơn</label><select id="mealGoal">'+goals.map(g=>'<option '+(g===goal?'selected':'')+'>'+g+'</option>').join('')+'</select></div><div class="field"><label>Thực phẩm cần tránh (cách nhau bằng dấu phẩy)</label><input id="foodAvoid" value="'+mealEsc(avoid)+'" placeholder="Ví dụ: cá, trứng, sữa"></div><button class="primary" id="saveMealPrefs">Áp dụng và tạo lại thực đơn</button><p class="muted">Lưu ý: bộ lọc từ khóa chỉ hỗ trợ sàng lọc sơ bộ, không thay thế đánh giá dị ứng; kiểm tra nhãn thành phần và nguy cơ nhiễm chéo.</p></section><section class="card form-card meal-guidance"><b>📌 Tần suất và kết cấu theo tuổi</b><p>'+ageGuide+'</p><p>WHO gợi ý 2–3 bữa/ngày ở 6–8 tháng và 3–4 bữa/ngày ở 9–23 tháng. Đây là khung tham khảo, không phải ép bé ăn đủ số bữa; đáp ứng tín hiệu đói/no và tiếp tục sữa mẹ/sữa công thức.</p></section><h2>📅 Lịch món 30 ngày</h2>'+dayHtml+mealTrialSection()+'<section class="card form-card"><b>⚠️ An toàn ăn dặm</b><p>Không dùng mật ong trước 12 tháng; tránh thêm muối/đường; không cho uống sữa bò thay sữa mẹ/sữa công thức trước 12 tháng. Nấu chín kỹ thịt, cá, trứng; kiểm tra xương; tránh hạt nguyên, nho nguyên quả và miếng thức ăn cứng/tròn dễ hóc. Bé ngồi thẳng và luôn có người lớn giám sát.</p><p>Không ép ăn; dừng khi bé có dấu hiệu no hoặc quay đầu. Khẩu phần và dinh dưỡng ghi trong công thức là ước tính, không phải chỉ định cá thể.</p><p class="muted">Nguồn: <a href="https://www.who.int/publications/i/item/9789240081864" target="_blank" rel="noopener">WHO – Hướng dẫn ăn bổ sung 6–23 tháng (2023)</a> · <a href="https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/" target="_blank" rel="noopener">CDC – Thực phẩm cho trẻ 6–24 tháng</a>.</p></section>';
  };
  document.addEventListener('input',e=>{if(e.target?.id==='mealSearchInput'){const box=document.querySelector('#mealSearchResults');if(box)box.innerHTML=mealSearchHtml(e.target.value);}});
  document.addEventListener('click',e=>{if(e.target.closest('#saveMealPrefs')){const age=document.querySelector('#mealAgeStage')?.value;if(age)data.baby.mealAgeStage=age;}},true);
  document.addEventListener('click',e=>{
    if(e.target.closest('#saveFoodTrial')){
      const food=document.querySelector('#foodTrialName')?.value.trim(),date=document.querySelector('#foodTrialDate')?.value,reaction=document.querySelector('#foodTrialReaction')?.value,note=document.querySelector('#foodTrialNote')?.value.trim()||'';
      if(!food||!date){toast('Nhập tên thực phẩm và ngày thử');return;}
      data.foodTrials=data.foodTrials||[];data.foodTrials.push({id:Date.now(),food,date,reaction,note});save();showTab('menu');toast('Đã lưu nhật ký thực phẩm');return;
    }
    const done=e.target.closest('[data-meal-done]');
    if(done){
      const date=done.dataset.date,slot=done.dataset.slot;data.mealPlanLog=data.mealPlanLog||{};data.mealPlanLog[date]=data.mealPlanLog[date]||{};const old=data.mealPlanLog[date][slot]||{};
      data.mealPlanLog[date][slot]={...old,done:done.checked};
      if(done.checked&&!old.entryId){const dayMeals=done.closest('.day-content');const recipe=dayMeals?.querySelectorAll('.recipe h3')[+slot]?.textContent||'Bữa ăn theo thực đơn';const amount=dayMeals?.querySelectorAll('[data-meal-amount]')[+slot]?.value||'';const row={id:Date.now(),type:'meal',date,title:recipe,food:recipe,amount,value:amount?amount+' g/ml':'Đã ăn',note:'Đánh dấu từ thực đơn BabyCare AI'};data.entries.push(row);data.mealPlanLog[date][slot].entryId=row.id;}
      if(!done.checked&&old.entryId){data.entries=data.entries.filter(x=>x.id!==old.entryId);delete data.mealPlanLog[date][slot].entryId;}
      save();const details=done.closest('details');const wasOpen=details?.open;showTab('menu');if(wasOpen){const target=[...document.querySelectorAll('.meal-day')].find(x=>x.querySelector('[data-date="'+date+'"]'));if(target)target.open=true;}toast(done.checked?'Đã ghi nhận bữa ăn':'Đã bỏ đánh dấu bữa ăn');return;
    }
  });
  document.addEventListener('change',e=>{
    const input=e.target.closest('[data-meal-amount]');if(!input)return;
    const {date,slot}=input.dataset;data.mealPlanLog=data.mealPlanLog||{};data.mealPlanLog[date]=data.mealPlanLog[date]||{};data.mealPlanLog[date][slot]={...(data.mealPlanLog[date][slot]||{}),amount:input.value};save();toast('Đã lưu lượng ăn');
  });
  // Keep the new planner compatible with the existing preference-save handler.
})();