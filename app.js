"use strict";
const navText={zh:{switch:"EN",theme:"深色",light:"浅色"},en:{switch:"中文",theme:"Dark",light:"Light"}};
const c=window.COURSE, all=window.ENTRIES;
const $=id=>document.getElementById(id);
const loc=new URL(location.href);
let en=loc.searchParams.get("lang")==="en", dark=loc.searchParams.has("theme")?loc.searchParams.get("theme")==="dark":matchMedia("(prefers-color-scheme:dark)").matches;
const t=(zh,eng)=>en?eng:zh, pair=a=>a[Number(en)];
const msg=(id,text)=>$(id).textContent=text;
const add=(parent,tag,text,cls)=>{
 const el=document.createElement(tag);
 el.textContent=text;
 if(cls)el.className=cls;
 parent.appendChild(el);
 return el;
};
const toggle=(button,yes)=>button.setAttribute("aria-pressed",String(yes));
const norm=s=>s.normalize("NFKC").toLowerCase().replace(/[\s·–—-]/gu,"");
let selected=all.find(x=>x.id===loc.searchParams.get("id"))||all.find(x=>x.id===c.first)||all[0],mode="question";
function sync(){
 loc.searchParams.set("lang",en?"en":"zh");
 loc.searchParams.set("theme",dark?"dark":"light");
 if(selected)loc.searchParams.set("id",selected.id);
 else loc.searchParams.delete("id");
 loc.hash=location.hash;
 if(location.protocol!=="file:")history.replaceState(null,"",loc);
}
function link(el,url,label){
 el.href=url;el.textContent=label;
}
function prompt(item,cmd){
 const intent=c.drill?(mode==="question"?
 t("只返回题面、题图路径、题号和题源。保留原条件，等我作答后再给提示或解答。","Return only the problem, figure paths, ID and source. Preserve the given conditions. Wait for my attempt before giving hints or solutions."):
 t("只解释选定的"+pair(c.views[mode])+"，标明题源及 answer.origin。","Explain only the requested view ("+pair(c.views[mode])+"). Cite the source and answer.origin.")):
 pair(item.request);
 return t("使用 "+c.repo+" 的本地副本。先读 AGENTS.md，保留已有改动。在仓库根目录运行 "+cmd+"。"+intent+"附上实测命令和出处。"+c.guard[0]+" 执行失败就报告原因。",
 "Use a local checkout of "+c.repo+". Read AGENTS.md and preserve existing changes. From the root run "+cmd+". "+intent+" Cite the command and sources. "+c.guard[1]+" Report any failure.");
}
function pick(){
 msg("confirmation","");
 const panel=$("selection"), methods=$("methods");
 panel.replaceChildren();methods.replaceChildren();
 const none=!selected;
 for(const id of ["copy","prompt-copy"])$(id).disabled=none;
 $("visit").hidden=none;
 if(none){
  add(panel,"b",t("没有找到匹配内容","No matching results"));
  msg("note",t("试试更短的关键词，或清除搜索框。","Shorten or clear the search term."));
  msg("example","—");msg("prompt","—");return;
 }
 const x=selected;
 add(panel,"span",x.id,"tag");
 add(panel,"b",t(x.title,x.en));
 add(panel,"p",c.drill?x.source.section+" · "+x.source.page:pair(x.evidence));
 if(c.drill){
  for(const view of ["question",...x.methods]){
   const b=add(methods,"button",pair(c.views[view]));
   toggle(b,view===mode);
   b.onclick=()=>{mode=view;pick();methods.querySelector('[aria-pressed="true"]').focus({preventScroll:true})};
  }
 }
 const cmd=c.drill?"node cli.mjs show "+x.id+(mode==="question"?"":" "+mode):x.command;
 const note=c.drill?(mode==="question"?t("先独立作答。此命令只取题面和出处。","Try it first. This command retrieves the prompt and source only."):t("这条命令包含所选解答。","This command includes the selected answer.")):pair(x.expected);
 msg("note",note);
 link($("visit"),c.drill?"../?q="+encodeURIComponent(x.id):x.url,c.drill?t("打开练习题 ↗","Open exercise ↗"):t("查看源文件 ↗","Inspect source ↗"));
 msg("example",cmd);msg("prompt",prompt(x,cmd));
}
function find(reset){
 const terms=$("lookup").value.trim().split(/\s+/u).map(norm).filter(Boolean);
 const matches=all.filter(x=>{
  const text=norm([x.id,x.title,x.en,...(x.tags||[]),x.chapter,x.source?.section,x.path].join("|"));
  return terms.every(k=>text.includes(k));
 });
 const exact=matches.find(x=>x.id.toLowerCase()===$("lookup").value.trim().toLowerCase());
 if(exact)selected=exact;
 else if(reset||!matches.includes(selected))selected=matches[0];
 if(reset)mode="question";
 msg("hits",matches.length+" / "+all.length);
 const block=$("items");
 block.replaceChildren();
 for(const x of matches){
  const b=add(block,"button","");
  add(b,"span",x.id,"tag");add(b,"span",t(x.title,x.en));
  toggle(b,x===selected);
  b.onclick=()=>{
   selected=x;mode="question";
   for(const other of block.children)toggle(other,other===b);
   pick();sync();
  };
 }
 const chosen=block.querySelector('[aria-pressed="true"]');
 if(chosen)block.scrollTop=Math.max(0,chosen.offsetTop-block.firstElementChild.offsetTop-50);
 pick();
}
const reviewData=window.PRODUCT_DATA;
const vState=["none","document","unit","both"];
let vIndex=Math.max(0,vState.indexOf(loc.searchParams.get("check"))),vRecord=loc.searchParams.get("record");
const languagesForReview=[
 ["ledger_elim.json","分歧记录","Disagreements","把每个金额与回答引用的版本放在一起。留意 verdict 是否有足够的证据。","Pair each amount with its cited version. Is there enough evidence for a verdict?"],
 ["ledger_fals.json","共识核验","Shared claim","三份回答都写了 USD。找到 holds 字段，检查原件能否推翻这个说法。","All answers say USD. Check whether the sources justify changing holds from untested to false."],
 ["finish.json","复核决定","Decision","base 记录底稿。work 列出能做的改动，open 把缺的证据交给接手人。","base names the starting point. work lists supported edits and open passes remaining questions to the next reviewer."],
 ["repair.json","改动依据","Change log","查 changes，看看修订针对哪个字段，证据落在原件的哪几行。","Read changes for the corrected field and the source lines behind the edit."],
 ["report.json","修订稿","Revised report","对照 R03，只有币种标签改变。要复查这次修改的理由，请一起取改动依据。","Only the currency differs from R03. Retrieve the change log for the supporting evidence."]
];
function vhSave(name,text,type){
 const url=URL.createObjectURL(new Blob([text],{type:type+";charset=utf-8"}));
 const a=document.createElement("a");a.href=url;a.download=name;
 document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function vhSheet(){
 const sheet=t(
  ["交付复核单","任务和验收条件","输入版本、日期、计量单位","每份回答、文件路径和出处","分歧","争议字段与各份回答","核对过的原件和行号","观察结果和判断，证据不足时保留疑点","共识","所有回答都采用的说法","能推翻它的原件或可复现步骤","原文、行号及结论（成立、被推翻、未查）","交接","采用的底稿与选择理由","每项修改的前后值、文件、依据","尚缺材料与下一步","逐一核实文件完整性、单位和内容，记录复核人和日期"],
  ["Delivery review","Task and acceptance criteria","Input versions, dates and units","Each answer, file path and source","Disagreements","Contested field and the readings given","Primary record and lines checked","Observation and verdict, including any doubts","Shared claims","Claim all answers have in common","Independent source or steps that might refute it","Exact text, lines and verdict (holds, contradicted, untested)","Handoff","Chosen base and reason","Before and after values with files and evidence","Missing material and next action","Verify file completeness, units and content. Record reviewer and date"]
 );
 return sheet.map((v,i)=>i===0?"# "+v:[4,8,12].includes(i)?"\n## "+v:"- [ ] "+v).join("\n\n")+"\n";
}
function vhMenu(chosen){
 const state=reviewData.cases[vState[vIndex]];
 const menu=$("vh-menu");
 if(!Object.hasOwn(state.files,chosen))chosen=Object.keys(state.files).at(-1);
 vRecord=chosen;
 for(const [i,[name,zh,english,descZH,descEN]] of languagesForReview.entries()){
   const b=menu.children[i]||add(menu,"button","");
   const ready=Object.hasOwn(state.files,name);
   b.type="button";b.disabled=!ready;toggle(b,name===chosen);
   b.replaceChildren();
   add(b,"b",t(zh,english)+(ready?"":t(" · 待查"," · Pending")));
   add(b,"small",name);
   b.onclick=()=>{vhMenu(name);loc.searchParams.set("record",name);sync()};
   if(name===chosen){
    msg("vh-file-title",t(zh,english)+" · "+name);
    msg("vh-description",t(descZH,descEN));
   }
 }
 msg("vh-lock",pair([
  ["先核实金额才能选底稿。两份证据齐全后可以取修订稿。","Choose a base after checking the amount. Both sources are needed for a revised report."],
  ["金额已核实。还缺币种的原始记录。","The amount is checked. The currency still needs its source."],
  ["币种已核实。打开定稿以选出底稿。","The currency is checked. Read the final report to select a base."],
  ["五份记录均可下载。用改动依据对照修订稿。","All five records are ready. Compare the change log with the revised report."]
 ][vIndex]));
 const raw=JSON.stringify(state.files[chosen],null,2)+"\n";
 msg("vh-preview",raw);$("vh-preview").scrollTop=0;
 const cmd="python -m examples.report_review --case "+state.case+" --file "+chosen;
 msg("vh-run",cmd);msg("vh-download",t("下载 ","Download ")+chosen);
 $("vh-download").onclick=()=>vhSave(chosen,raw,"application/json");
 $("vh-copy").onclick=()=>take(cmd);
}
function vhEvidence(onToggle){
 const state=reviewData.cases[vState[vIndex]];
 for(const [id,bit] of [["vh-doc",1],["vh-unit",2]]){
  const checked=Boolean(vIndex&bit);
  toggle($(id),checked);$(id+"-preview").hidden=!checked;
  msg(id+"-action",checked?t("− 撤回","− Withdraw"):t("＋ 核对","＋ Inspect"));
  $(id).onclick=()=>{vIndex^=bit;vhEvidence(true)};
 }
 msg("vh-count",(2-state.unresolved.length)+" / 2 "+t("已核实","checked"));
 const blank=t("待查","Open");
 msg("vh-amount",state.amount_millions??blank);msg("vh-currency",state.currency??blank);msg("vh-base",state.base?.toUpperCase()??blank);
 const [title,reason]=[
  [t("先别按票数签字","Hold the vote"),t("两份回答引用了同一份草稿。要判定金额，还得看定稿。币种也需要独立核实。","Two answers cite the same draft. Check the final report for the amount and verify the currency separately.")],
  [t("R03 用对了金额","R03 got the amount right"),t("定稿写的是 120 百万，却没有写币种。把币种留给下一位复核者，或继续查元数据。","The final document gives 120 million without a currency. Leave that field open for the next reviewer or check the metadata.")],
  [t("三份回答都写错了币种","All three used the wrong currency"),t("元数据把 EUR 和定稿文件名对应起来，却没有写收入金额。现在还选不出底稿。","The metadata links EUR to the final filename but supplies no amount. You cannot choose a base yet.")],
  [t("可交付 · 1.2 亿欧元","Ready to deliver · EUR 120 million"),t("以 R03 为底稿，把 USD 更正为 EUR。原始数字 120 来自定稿，单位来自元数据。这里只改标签，没有汇率换算。","Start with R03 and relabel USD as EUR. The figure of 120 comes from the report and its unit from the metadata. No conversion is needed.")]
 ][vIndex];
 msg("vh-verdict",title);msg("vh-reason",reason);
 const count=Object.keys(state.files).length;
 msg("vh-next",t("查看 "+count+" 份记录 ↓","See "+count+" records ↓"));
 vhMenu(onToggle?null:vRecord);
 if(onToggle){loc.searchParams.set("check",state.case);loc.searchParams.set("record",vRecord);sync()}
 $("vh-share").onclick=()=>{
  const u=new URL(location.href);
  u.searchParams.set("check",state.case);u.searchParams.set("record",vRecord);u.hash="evidence";
  take(u.href);
 };
}
const gradeKeys=["archived","base","out"];
function vhCalc(){
 const pretty=n=>(n/100).toFixed(2);
 const [a,b,y]=gradeKeys.map(key=>{
  const input=$("g-"+key), n=input.valueAsNumber;
  input.setAttribute("aria-valuetext",pretty(n));
  msg("o-"+key,pretty(n));
  return n;
 });
 const diff=y-b, raw=a+diff, result=Math.max(0,Math.min(100,raw));
 msg("vh-formula",pretty(a)+" + ("+pretty(y)+" − "+pretty(b)+")"+(raw===result?" =":" →"));
 msg("vh-score",pretty(result));
 msg("vh-score-note",raw!==result?t("原始结果 "+pretty(raw)+" 超出范围，最终分数限定在 0 和 1 之间。","The raw result of "+pretty(raw)+" is outside the range. The final score is capped at the nearest bound."):diff===0?t("两次复评分一样，保留存档选择分。","The fresh grades match, so the archived selection score stands."):t("这次修订让分数"+(diff>0?"提高":"降低")+"了 "+pretty(Math.abs(diff))+"。","The revision "+(diff>0?"adds ":"costs ")+pretty(Math.abs(diff))+" points."));
 msg("vh-score-cmd","python -m examples.report_review --scores "+[a,b,y].map(pretty).join(" "));
}
function product(){
 const target=$("vh-submissions");target.replaceChildren();
 for(const [key,r] of Object.entries(reviewData.rows)){
  const tr=add(target,"tr","");
  add(tr,"th",key.toUpperCase()).scope="row";
  add(tr,"td",r.source.includes("DRAFT")?t("草稿","Draft"):t("定稿","Final"));
  add(add(tr,"td",""),"span",String(r.revenue_millions));
  add(tr,"td",r.currency);
 }
 $("vh-sheet").onclick=()=>vhSave("review-"+(en?"en":"zh")+".md",vhSheet(),"text/markdown");
 vhEvidence(false);
 gradeKeys.forEach(k=>$("g-"+k).oninput=vhCalc);
 $("vh-score-copy").onclick=()=>take($("vh-score-cmd").textContent);
 $("vh-reset").onclick=()=>{
  for(const k of gradeKeys){const g=$("g-"+k);g.value=g.defaultValue}
  vhCalc();
 };
 vhCalc();
}

function render(){
 document.documentElement.lang=en?"en":"zh-CN";
 document.documentElement.dataset.theme=dark?"dark":"light";
 document.title=c.name+" · "+pair(c.title);
 const nav=navText[en?"en":"zh"];
 msg("language",nav.switch);msg("theme",dark?nav.light:nav.theme);
 toggle($("theme"),dark);
 msg("runtime",c.runtime);
 msg("heading",pair(c.heading)); msg("introSearch",pair(c.search));
 $("lookup").placeholder=pair(c.placeholder);
 msg("source-title",pair(c.sourceTitle));msg("source",pair(c.source));
 msg("limits",pair(c.limits));msg("rights",pair(c.rights));
 link($("docs"),c.docs[Number(en)],t("使用手册 ↗","User guide ↗"));
 link($("maintain"),c.maintain,t("维护说明 ↗","Maintenance ↗"));
 $("assets").replaceChildren();
 for(const [name,url] of c.assets)link(add($("assets"),"a",name),url,name);
 for(const el of document.querySelectorAll("[data-label]")){
   el.setAttribute("aria-label",pair(el.dataset.label.split("|")));
 }
 if(typeof product==="function")product();
 find(false);
 document.body.dataset.ready="true";
}
let notification;
async function take(text){
 try{
   await navigator.clipboard.writeText(text);
   msg("notice",t("已复制","Copied"));
   $("notice").hidden=false;
   clearTimeout(notification);
   notification=setTimeout(()=>$("notice").hidden=true,2400);
 }catch{
   const manual=add(document.body,"dialog","","manual");
   const field=add(manual,"textarea",text);
   field.value=text;
   const done=add(manual,"button",t("完成","Done"));
   done.onclick=()=>manual.close();
   manual.onclose=()=>manual.remove();
   manual.showModal();field.focus();field.select();
 }
}
function chooseTask(id,scroll=true){
 $("lookup").value=id;find(true);sync();
 if(scroll)$("find").scrollIntoView();
}
for(const button of document.querySelectorAll("[data-task]"))button.onclick=()=>chooseTask(button.dataset.task);
for(const button of document.querySelectorAll("[data-prompt]"))button.onclick=()=>{
 const x=all.find(a=>a.id===button.dataset.prompt);
 if(!x)return;
 const command=c.drill?"node cli.mjs show "+x.id:x.command;
 const prev=mode;mode="question";
 const text=prompt(x,command);mode=prev;
 take(text);
};
$("lookup").oninput=()=>{find(true);sync()};
$("copy").onclick=()=>take($("example").textContent);
$("prompt-copy").onclick=()=>take($("prompt").textContent);
$("language").onclick=()=>{en=!en;render();sync()};
$("theme").onclick=()=>{dark=!dark;render();sync()};
render();
