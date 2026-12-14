/* WHO Child Growth Standards 2006 LMS parameters, birth–24 months.
 * Source tables: CDC/NCHS WHO Growth Charts data files (WHO 2006).
 * Arrays: [completed month, L, M, S]. Keep this file read-only.
 */
window.WHO_GROWTH={
 weight:{
 boys:[[0,.3487,3.3464,.14602],[1,.2297,4.4709,.13395],[2,.197,5.5675,.12385],[3,.1738,6.3762,.11727],[4,.1553,7.0023,.11316],[5,.1395,7.5105,.1108],[6,.1257,7.934,.10958],[7,.1134,8.297,.10902],[8,.1021,8.6151,.10882],[9,.0917,8.9014,.10881],[10,.082,9.1649,.10891],[11,.073,9.4122,.10906],[12,.0644,9.6479,.10925],[13,.0563,9.8749,.10949],[14,.0487,10.0953,.10976],[15,.0413,10.3108,.11007],[16,.0343,10.5228,.11041],[17,.0275,10.7319,.11079],[18,.0211,10.9385,.11119],[19,.0148,11.143,.11164],[20,.0087,11.3462,.11211],[21,.0029,11.5486,.11261],[22,-.0028,11.7504,.11314],[23,-.0083,11.9514,.11369],[24,-.0137,12.1515,.11426]],
 girls:[[0,.3809,3.2322,.14171],[1,.1714,4.1873,.13724],[2,.0962,5.1282,.13],[3,.0402,5.8458,.12619],[4,-.005,6.4237,.12402],[5,-.043,6.8985,.12274],[6,-.0756,7.297,.12204],[7,-.1039,7.6422,.12178],[8,-.1288,7.9487,.12181],[9,-.1507,8.2254,.12199],[10,-.17,8.48,.12223],[11,-.1872,8.7192,.12247],[12,-.2024,8.9481,.12268],[13,-.2158,9.1699,.12283],[14,-.2278,9.387,.12294],[15,-.2384,9.6008,.12299],[16,-.2478,9.8124,.12303],[17,-.2562,10.0226,.12306],[18,-.2637,10.2315,.12309],[19,-.2703,10.4393,.12315],[20,-.2762,10.6464,.12323],[21,-.2815,10.8534,.12335],[22,-.2862,11.0608,.1235],[23,-.2903,11.2688,.12369],[24,-.2941,11.4775,.1239]]
 },
 length:{
 boys:[[0,1,49.8842,.03795],[1,1,54.7244,.03557],[2,1,58.4249,.03424],[3,1,61.4292,.03328],[4,1,63.886,.03257],[5,1,65.9026,.03204],[6,1,67.6236,.03165],[7,1,69.1645,.03139],[8,1,70.5994,.03124],[9,1,71.9687,.03117],[10,1,73.2812,.03118],[11,1,74.5388,.03125],[12,1,75.7488,.03137],[13,1,76.9186,.03154],[14,1,78.0497,.03174],[15,1,79.1458,.03197],[16,1,80.2113,.03222],[17,1,81.2487,.0325],[18,1,82.2587,.03279],[19,1,83.2418,.0331],[20,1,84.1996,.03342],[21,1,85.1348,.03376],[22,1,86.0477,.0341],[23,1,86.941,.03445],[24,1,87.8161,.03479]],
 girls:[[0,1,49.1477,.0379],[1,1,53.6872,.0364],[2,1,57.0673,.03568],[3,1,59.8029,.0352],[4,1,62.0899,.03486],[5,1,64.0301,.03463],[6,1,65.7311,.03448],[7,1,67.2873,.03441],[8,1,68.7498,.0344],[9,1,70.1435,.03444],[10,1,71.4818,.03452],[11,1,72.771,.03464],[12,1,74.015,.03479],[13,1,75.2176,.03496],[14,1,76.3817,.03514],[15,1,77.5099,.03534],[16,1,78.6055,.03555],[17,1,79.671,.03576],[18,1,80.7079,.03598],[19,1,81.7182,.0362],[20,1,82.7036,.03643],[21,1,83.6654,.03666],[22,1,84.604,.03688],[23,1,85.5202,.03711],[24,1,86.4153,.03734]]
 },
 head:{
 boys:[[0,1,34.4618,.03686],[1,1,37.2759,.03133],[2,1,39.1285,.02997],[3,1,40.5135,.02918],[4,1,41.6317,.02868],[5,1,42.5576,.02837],[6,1,43.3306,.02817],[7,1,43.9803,.02804],[8,1,44.53,.02796],[9,1,44.9998,.02792],[10,1,45.4051,.0279],[11,1,45.7573,.02789],[12,1,46.0661,.02789],[13,1,46.3395,.02789],[14,1,46.5844,.02791],[15,1,46.806,.02792],[16,1,47.0088,.02795],[17,1,47.1962,.02797],[18,1,47.3711,.028],[19,1,47.5357,.02803],[20,1,47.6919,.02806],[21,1,47.8408,.0281],[22,1,47.9833,.02813],[23,1,48.1201,.02817],[24,1,48.2515,.02821]],
 girls:[[0,1,33.8787,.03496],[1,1,36.5463,.0321],[2,1,38.2521,.03168],[3,1,39.5328,.0314],[4,1,40.5817,.03119],[5,1,41.459,.03102],[6,1,42.1995,.03087],[7,1,42.829,.03075],[8,1,43.3671,.03063],[9,1,43.83,.03053],[10,1,44.2319,.03044],[11,1,44.5844,.03035],[12,1,44.8965,.03027],[13,1,45.1752,.03019],[14,1,45.4265,.03012],[15,1,45.6551,.03006],[16,1,45.865,.02999],[17,1,46.0598,.02993],[18,1,46.2424,.02987],[19,1,46.4152,.02982],[20,1,46.5801,.02977],[21,1,46.7384,.02972],[22,1,46.8913,.02967],[23,1,47.0391,.02962],[24,1,47.1822,.02957]]
 }
};

/* BabyCare AI 4.9 – WHO 2006 growth interpretation and charts.
   Uses the LMS reference arrays above; values are screening aids, not diagnoses. */
(function(){
  const escW=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const zCuts=[-1.8808,-1.0364,0,1.0364,1.8808];
  function ageMonths(date,birth){return (new Date(date+'T12:00:00')-new Date(birth+'T12:00:00'))/(86400000*30.4375)}
  function lmsAt(metric,sex,months){
    const group=window.WHO_GROWTH?.[metric]?.[sex];if(!group||months<0||months>24)return null;
    const lo=Math.floor(months),hi=Math.min(24,Math.ceil(months)),a=group[lo],b=group[hi],t=months-lo;
    return a.map((v,i)=>v+(b[i]-v)*t);
  }
  function zScore(value,lms){
    if(!(value>0)||!lms)return null;const [L,M,S]=lms;
    const z=Math.abs(L)<1e-8?Math.log(value/M)/S:(Math.pow(value/M,L)-1)/(L*S);
    return Number.isFinite(z)?z:null;
  }
  function cdf(z){
    const sign=z<0?-1:1,x=Math.abs(z)/Math.sqrt(2),t=1/(1+0.3275911*x);
    const erf=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);
    return 0.5*(1+sign*erf);
  }
  function pct(z){return Math.max(0.1,Math.min(99.9,cdf(z)*100))}
  function status(z){if(z===null)return 'Chưa đủ dữ liệu';if(z < -3||z>3)return 'Ngoài khoảng ±3 SD – cần được nhân viên y tế đánh giá';if(z < -2)return 'Thấp hơn −2 SD – nên trao đổi với nhân viên y tế';if(z>2)return 'Cao hơn +2 SD – nên trao đổi với nhân viên y tế';return 'Trong khoảng ±2 SD';}
  function chart(metric,label,unit,rows,sex,field){
    field=field||metric;
    const points=rows.filter(x=>x[field]!==''&&x[field]!=null).map(x=>({m:ageMonths(x.date,data.baby.birth),v:Number(x[field]),date:x.date})).filter(p=>p.m>=0&&p.m<=24&&p.v>0);
    if(!points.length)return '<div class="bc49-empty">Chưa có số đo '+label.toLowerCase()+' hợp lệ trong giai đoạn 0–24 tháng.</div>';
    const all=Array.from({length:25},(_,i)=>lmsAt(metric,sex,i)).filter(Boolean);
    const vals=points.map(p=>p.v).concat(all.flatMap(l=>zCuts.map(z=>l[1]*Math.pow(1+l[0]*l[2]*z,1/l[0]))));
    let ymin=Math.min(...vals)*.88,ymax=Math.max(...vals)*1.08;if(!Number.isFinite(ymin)||!Number.isFinite(ymax)||ymax<=ymin)return '';
    const W=640,H=220,L=42,R=12,T=12,B=30,X=m=>L+m/24*(W-L-R),Y=v=>T+(ymax-v)/(ymax-ymin)*(H-T-B);
    const colors=['#9aa1b2','#b6a3d9','#ec91b0','#b6a3d9','#9aa1b2'];
    let lines=zCuts.map((z,i)=>{let d=Array.from({length:25},(_,m)=>{const a=lmsAt(metric,sex,m);const v=a[1]*Math.pow(1+a[0]*a[2]*z,1/a[0]);return (m?'L':'M')+X(m).toFixed(1)+','+Y(v).toFixed(1)}).join(' ');return '<path d="'+d+'" fill="none" stroke="'+colors[i]+'" stroke-width="'+(i===2?2:1.2)+'" stroke-dasharray="'+(i===2?'':'4 4')+'"/>'}).join('');
    let dots=points.map(p=>'<circle cx="'+X(p.m).toFixed(1)+'" cy="'+Y(p.v).toFixed(1)+'" r="4.5" fill="#e8759e"><title>'+escW(p.date)+': '+p.v+' '+unit+'</title></circle>').join('');
    let axes='<path d="M'+L+','+T+' V'+(H-B)+' H'+(W-R)+'" fill="none" stroke="#cfd3df"/>'+[0,6,12,18,24].map(m=>'<text x="'+X(m)+'" y="'+(H-9)+'" text-anchor="middle" font-size="10" fill="#7f879b">'+m+'</text>').join('')+'<text x="'+(W/2)+'" y="'+(H-1)+'" text-anchor="middle" font-size="9" fill="#7f879b">Tuổi (tháng)</text>';
    return '<div class="bc49-chart-wrap"><b>'+label+'</b><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Biểu đồ '+label+' theo chuẩn WHO">'+axes+lines+dots+'</svg><div class="bc49-legend"><span>— P50</span><span>┄ P15 / P85</span><span>· P3 / P97</span><span>● Số đo bé</span></div></div>';
  }
  window.renderWhoGrowth=function(){
    const host=document.getElementById('whoGrowthDashboard');if(!host)return;
    const baby=data.baby||{},sex=baby.sex==='Bé gái'?'girls':baby.sex==='Bé trai'?'boys':'';
    if(!baby.birth||!sex){host.innerHTML='<div class="card form-card"><h2>📈 Biểu đồ tăng trưởng WHO</h2><p class="muted">Cập nhật ngày sinh và giới tính trong Hồ sơ để xem biểu đồ theo chuẩn WHO.</p></div>';return}
    const rows=(data.entries||[]).filter(x=>x.type==='growth'&&x.date).sort((a,b)=>a.date.localeCompare(b.date));
    const metrics=[['weight','Cân nặng theo tuổi','kg'],['length','Chiều dài theo tuổi','cm'],['head','Vòng đầu theo tuổi','cm']];
    const recent=rows.map(x=>{const m=ageMonths(x.date,baby.birth),lms=lmsAt('weight',sex,m),z=zScore(Number(x.weight),lms);return {x,m,z}}).filter(o=>o.m>=0&&o.m<=24&&o.z!==null);
    const latest=recent[recent.length-1];
    const result=latest?'<div class="bc49-result"><small>ĐÁNH GIÁ THAM KHẢO – LẦN ĐO MỚI NHẤT</small><b>'+escW(latest.x.date)+' · '+Number(latest.x.weight).toFixed(2)+' kg</b><span>Z-score '+latest.z.toFixed(2)+' · bách phân vị khoảng '+pct(latest.z).toFixed(1)+'</span><p>'+status(latest.z)+'</p></div>':'<div class="bc49-empty">Nhập số đo cân nặng và ngày đo để tính Z-score tham khảo.</div>';
    host.innerHTML='<section class="card form-card bc49-panel"><h2>📈 Biểu đồ tăng trưởng WHO (0–24 tháng)</h2><p class="muted">Tham chiếu WHO Child Growth Standards 2006. Bé: '+escW(baby.sex)+' · Ngày sinh: '+escW(baby.birth)+'.</p>'+result+
    metrics.map(([key,label,unit])=>chart(key,label,unit,rows,sex,key==='length'?'height':key)).join('')+
    '<div class="bc49-table"><b>Lịch sử số đo</b>'+(rows.length?rows.slice().reverse().map(x=>'<div><span>'+escW(x.date)+'</span><span>'+(x.weight?escW(x.weight)+' kg':'—')+'</span><span>'+(x.height?escW(x.height)+' cm':'—')+'</span><span>'+(x.head?escW(x.head)+' cm':'—')+'</span></div>').join(''):'<p class="muted">Chưa có số đo.</p>')+'</div>'+
    '<p class="bc49-disclaimer">Biểu đồ là công cụ theo dõi sàng lọc, không chẩn đoán. Một điểm đo đơn lẻ không kết luận tình trạng dinh dưỡng; cần xem xu hướng nhiều lần đo, tuổi thai khi sinh, cách đo và đánh giá của nhân viên y tế. Chuẩn chiều dài nằm phù hợp trẻ dưới 2 tuổi. Trẻ sinh non cần được đánh giá tuổi hiệu chỉnh theo hướng dẫn chuyên môn.</p></section>';
  };
})();
