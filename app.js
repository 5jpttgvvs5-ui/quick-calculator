(()=> {
const $=id=>document.getElementById(id), PAGES_KEY='hasbتي.pages.v1';
const fmt=n=>new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(Number.isFinite(n)?n:0);
const number=v=>{const s=String(v??'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/,/g,'.').trim();if(s==='')return 0;const n=Number(s);return Number.isFinite(n)&&n>=0?n:NaN};
const readPages=()=>{try{const p=JSON.parse(localStorage.getItem(PAGES_KEY)||'null');if(Array.isArray(p)&&p.length)return p.filter(x=>x&&typeof x.id==='string')}catch{}return [{id:'page1',title:'الصفحة'},{id:'page2',title:'الصفحة'}]};
let pages=readPages(), params=new URLSearchParams(location.search), currentId=params.get('sheet')||'page1';
if(!pages.some(p=>p.id===currentId)){currentId='page1';}
if(!pages.some(p=>p.id==='page1'))pages.push({id:'page1',title:'الصفحة'});
if(!pages.some(p=>p.id==='page2'))pages.push({id:'page2',title:'الصفحة'});
const index=()=>pages.findIndex(p=>p.id===currentId);
const storageKey=id=>id==='page1'?'hasbتي.rows.v1':id==='page2'?'hasbتي.rows.page2.v1':'hasbتي.rows.'+id+'.v1';
const savePages=()=>localStorage.setItem(PAGES_KEY,JSON.stringify(pages));
function drawNav(){const nav=$('pageNav');nav.innerHTML='';pages.forEach((p,i)=>{const a=document.createElement('a');a.className='page-tab'+(p.id===currentId?' active':'');a.href='index.html?sheet='+encodeURIComponent(p.id);a.textContent='الصفحة '+(i+1);nav.append(a)});$('pageLabel').textContent='الصفحة '+(index()+1);document.title='حاسبتي | الصفحة '+(index()+1)}
drawNav();
let rows=[],serial=0;const KEY=storageKey(currentId);
function save(){try{localStorage.setItem(KEY,JSON.stringify(rows));$('saveState').textContent='تم الحفظ تلقائيًا ✓'}catch{$('saveState').textContent='تعذر الحفظ على هذا المتصفح'}}
function total(r){const q=number(r.qty),p=number(r.price);return Number.isFinite(q*p)?q*p:0}
function addRow(focus=true){rows.push({id:++serial,qty:'',price:'',selected:false,red:false});render();if(focus)document.querySelector('[data-id="'+serial+'"][data-field="qty"]')?.focus();save()}
function render(){const body=$('rows');body.innerHTML='';$('emptyState').hidden=rows.length!==0;document.querySelector('.table-scroll').hidden=rows.length===0;
rows.forEach((r,i)=>{const tr=document.createElement('tr');if(r.selected)tr.classList.add('selected');if(r.red)tr.classList.add('row-red');
const check=document.createElement('input');check.type='checkbox';check.checked=!!r.selected;check.setAttribute('aria-label','تحديد الصف '+(i+1));check.addEventListener('change',()=>{r.selected=check.checked;render();save()});
const td0=document.createElement('td');td0.className='check-col';td0.append(check);const td1=document.createElement('td');td1.className='num';td1.textContent=String(i+1).padStart(2,'0');
const makeInput=(field,label)=>{const td=document.createElement('td'),input=document.createElement('input');input.className='cell-input';input.type='text';input.inputMode='decimal';input.placeholder=label;input.value=r[field];input.dataset.id=r.id;input.dataset.field=field;input.setAttribute('aria-label',label+' للصف '+(i+1));input.addEventListener('input',()=>{r[field]=input.value;tdTotal.textContent=fmt(total(r));updateSummary();save()});input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(field==='qty')tr.querySelector('[data-field="price"]').focus();else{const next=tr.nextElementSibling?.querySelector('[data-field="qty"]');if(next)next.focus();else addRow(true)}}else if(e.key==='ArrowDown'&&field==='qty')tr.nextElementSibling?.querySelector('[data-field="qty"]')?.focus();else if(e.key==='ArrowUp'&&field==='qty')tr.previousElementSibling?.querySelector('[data-field="qty"]')?.focus()});td.append(input);return td};
const tdQty=makeInput('qty','العدد'),tdPrice=makeInput('price','السعر');const tdTotal=document.createElement('td');tdTotal.className='total';tdTotal.textContent=fmt(total(r));
const tdRed=document.createElement('td'),red=document.createElement('button');red.type='button';red.className='red-toggle'+(r.red?' is-red':'');red.textContent=r.red?'إلغاء الأحمر':'تمييز بالأحمر';red.setAttribute('aria-label',(r.red?'إلغاء تمييز':'تمييز')+' الصف '+(i+1));red.onclick=()=>{r.red=!r.red;render();save()};tdRed.append(red);
const tdDel=document.createElement('td'),del=document.createElement('button');del.className='delete';del.type='button';del.textContent='×';del.title='حذف الصف';del.setAttribute('aria-label','حذف الصف '+(i+1));del.onclick=()=>{rows=rows.filter(x=>x.id!==r.id);render();save()};tdDel.append(del);tr.append(td0,td1,tdQty,tdPrice,tdTotal,tdRed,tdDel);body.append(tr)});
$('selectAll').checked=rows.length>0&&rows.every(r=>r.selected);$('selectAll').indeterminate=rows.some(r=>r.selected)&&!rows.every(r=>r.selected);updateSummary()}
function updateSummary(){$('rowCount').textContent=fmt(rows.length).replace(/٫٠٠$/,'');$('allTotal').textContent=fmt(rows.reduce((s,r)=>s+total(r),0));$('selectedTotal').textContent=fmt(rows.filter(r=>r.selected).reduce((s,r)=>s+total(r),0))}
function calculateAllPages(){
 let grandTotal=0;
 pages.forEach(page=>{
  let pageRows=[];
  if(page.id===currentId){pageRows=rows}
  else{try{const saved=JSON.parse(localStorage.getItem(storageKey(page.id))||'[]');if(Array.isArray(saved))pageRows=saved}catch{}}
  grandTotal+=pageRows.reduce((sum,row)=>sum+total(row),0);
 });
 $('allPagesTotal').textContent=fmt(grandTotal);
 $('allPagesTotal').setAttribute('aria-label','إجمالي كل الصفحات '+fmt(grandTotal));
}
$('allPagesTotalBtn').onclick=calculateAllPages;
function selectAll(on){rows.forEach(r=>r.selected=on);render();save()}
$('addBtn').onclick=$('addInline').onclick=$('emptyAdd').onclick=()=>addRow();
$('selectAll').onchange=e=>selectAll(e.target.checked);$('selectAllBtn').onclick=()=>selectAll(true);$('clearSelectionBtn').onclick=()=>selectAll(false);
$('clearBtn').onclick=()=>{if(!rows.length)return;if(confirm('متأكد إنك عايز تمسح كل الصفوف في الصفحة دي؟')){rows=[];serial=0;render();save()}};
function createPageAt(position){const id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);pages.splice(position,0,{id,title:'الصفحة'});savePages();location.href='index.html?sheet='+encodeURIComponent(id)}
$('insertPageBtn').onclick=()=>createPageAt(index());$('addPageAfterBtn').onclick=()=>createPageAt(index()+1);
try{const saved=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(saved))rows=saved.filter(r=>r&&typeof r==='object').map((r,i)=>({id:Number(r.id)||i+1,qty:String(r.qty??''),price:String(r.price??''),selected:!!r.selected,red:!!r.red}));serial=Math.max(0,...rows.map(r=>r.id))}catch{rows=[]}
if(!rows.length)rows.push({id:++serial,qty:'',price:'',selected:false,red:false});render();
})();