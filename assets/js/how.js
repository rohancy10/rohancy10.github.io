{
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const STAGES=[
{k:"Joiner",h:"A new identity arrives",p:["I keep the HR system as the only place a person can be created. Everything downstream is derived from it, never hand-made in a target system.","I map the person to a role and let role-based rules decide birthright access, so day-one access is a policy decision rather than a ticket someone has to chase.","The workflow provisions into the directories, ERP and SaaS applications without anyone touching a console, and every account is correlated back to its identity.","Privileged access is deliberately excluded. It is requested separately and vaulted, so nobody starts their first day holding standing admin rights."],r:"Provisioning automated across 10+ business units."},
{k:"Mover",h:"The role changes",p:["Movers run off the same HR feed and the same pipeline as joiners, with a different trigger.","Access is recalculated against the new role, and what the old role justified comes off. This is the step that gets skipped most often, and it is why people quietly collect access for years.","I key roles on codes, not names, so an HR relabel or restructure does not revoke access nobody meant to touch.","Segregation of duties checks run against the resulting combination before anything is committed."],r:"Access reflects the current job, not the career history."},
{k:"Leaver",h:"The identity leaves",p:["Termination is driven off the HR feed, so the control can be tested and does not depend on a manager raising a ticket.","Deprovisioning fires across every connected application at once, in stages where rehires matter: disable first, delete later.","Privileged credentials are rotated and returned to the vault, because disabling an account does not help if a shared credential is already known.","Failures are re-queued, not cancelled, so the audit trail stays whole."],r:"Standing access for terminated users eliminated."},
{k:"Certify",h:"Prove it to the auditors",p:["Campaigns run on a schedule for users, privileged roles, admin accounts and service accounts, reviewed by the people who can actually judge whether access is still justified.","Reviewers who cannot understand the question approve everything, so items carry descriptions, last-login dates and privilege levels in the language of the business.","Revocations flow straight back into the platform as automated remediation, not a spreadsheet for an operations team.","I design the controls with internal audit and external SOX teams, so evidence is captured while the campaign runs."],r:"5+ previously manual recertification controls automated."},
{k:"Onboard",h:"A new application joins",p:["I work with the application owner, the vendor and the business to establish what the access model really is, then pick the integration that fits: REST, SCIM, SOAP, LDAP, JDBC or a governed file feed.","Authentication is measured before any estimate is given. Entitlements are collected first and modelled second, because a bad model poisons every certification after it.","Roles bundle the application access with its SSO group, so one approval grants both and one leaver removes both.","Then it joins the same lifecycle, reviews and reporting as every other application."],r:"20+ applications integrated and under governance."},
{k:"Operate",h:"Keep the platform standing",p:["I own the platform itself: upgrades, patching, regression testing, cloud re-platforming and the customisations that have to survive each release.","Incidents are worked to root cause rather than closed at the symptom, and the fix becomes a preventive control or a playbook entry.","Reporting on orphan, dormant and leaver accounts and privileged activity lets IT, compliance and CISO leadership see the estate without asking me for a number.","Risk identification and remediation run automatically, which is where most of the manual load used to sit."],r:"60% fewer recurring identity incidents, 80% less manual workload."}
];
const tabs=document.getElementById("tabs"),panel=document.getElementById("panel");
tabs.innerHTML=STAGES.map((s,i)=>`<button type="button" role="tab" id="tab-${i}" aria-controls="panel" aria-selected="${i===0}"><i></i>${esc(s.k)}</button>`).join("");
const show=i=>{const s=STAGES[i];for(const b of tabs.children)b.setAttribute("aria-selected",b.id==="tab-"+i);panel.setAttribute("aria-labelledby","tab-"+i);panel.innerHTML=`<h3>${esc(s.h)}</h3><ol>${s.p.map(x=>`<li>${esc(x)}</li>`).join("")}</ol><p class="res">${esc(s.r)}</p>`};
tabs.addEventListener("click",e=>{const b=e.target.closest("button");if(b)show(+b.id.split("-")[1])});
tabs.addEventListener("keydown",e=>{const n=STAGES.length,c=[...tabs.children].findIndex(b=>b.getAttribute("aria-selected")==="true");let j=null;if(e.key==="ArrowDown"||e.key==="ArrowRight")j=(c+1)%n;if(e.key==="ArrowUp"||e.key==="ArrowLeft")j=(c-1+n)%n;if(j!==null){e.preventDefault();show(j);tabs.children[j].focus()}});
show(0);

const fromHash=()=>{const m=location.hash.match(/^#stage-(\d)$/);if(m&&+m[1]<STAGES.length){show(+m[1]);document.getElementById("how").scrollIntoView()}};
fromHash();window.addEventListener("hashchange",fromHash);
/* route map */
const STN=[["HR source",0],["Identity record",2],["Roles and policy",1],["Approval",3],["Provisioning",4]];
const ENDS=["Directories","ERP","SaaS apps"];
const svg=document.getElementById("mapsvg"),box=document.getElementById("map");
const NS="http://www.w3.org/2000/svg";
let played=false;
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const draw=()=>{
const W=box.clientWidth,H=box.clientHeight;if(!W||!H)return;
const vert=W<620;
let main=[],ends=[],pam,cert="",path="";
if(!vert){
const x0=10,x1=W*0.72,y=H*0.38,step=(x1-x0)/(STN.length-1);
main=STN.map((s,i)=>({n:s[0],st:s[1],x:x0+i*step,y}));
const ex=W-10-Math.min(140,W*0.14),gap=Math.min(70,H*0.24);
ends=ENDS.map((n,i)=>({n,st:5,x:ex,y:y+(i-1)*gap}));
const ap=main[3];pam={n:"PAM vault",st:3,x:ap.x,y:H*0.86};
const pv=main[4];
path=`M${main[0].x},${y} H${pv.x}`;
const fan=ends.map(e=>`M${pv.x},${y} C${pv.x+60},${y} ${e.x-70},${e.y} ${e.x},${e.y}`).join(" ");
path+=" "+fan;
const rp=main[2],cy=H*0.7;
cert=`M${ends[2].x},${ends[2].y} C${ends[2].x-40},${cy+30} ${rp.x+120},${cy} ${rp.x+40},${cy} Q${rp.x},${cy} ${rp.x},${y+14}`;
}else{
const x=26,y0=14,y1=H*0.62,step=(y1-y0)/(STN.length-1);
main=STN.map((s,i)=>({n:s[0],st:s[1],x,y:y0+i*step}));
const pv=main[4];
ends=ENDS.map((n,i)=>({n,st:5,x:x+70,y:pv.y+50+i*46}));
const ap=main[3];pam={n:"PAM vault",st:3,x:x+150,y:ap.y+44};
path=`M${x},${main[0].y} V${pv.y} `+ends.map(e=>`M${x},${pv.y} C${x},${e.y} ${x},${e.y} ${e.x},${e.y}`).join(" ");
}
const ap=main[3];
const pamPath=vert?`M${ap.x},${ap.y} Q${ap.x+6},${pam.y} ${ap.x+40},${pam.y} H${pam.x}`:`M${ap.x},${ap.y} V${pam.y}`;
const st=s=>`<g class="st" tabindex="0" role="button" data-st="${s.st}" aria-label="${esc(s.n)}: open stage"><circle cx="${s.x}" cy="${s.y}" r="9" fill="var(--card)" stroke="var(--ink)" stroke-width="3"/></g>`;
const lab=(s,pos)=>{let tx=s.x,ty=s.y,a="middle";if(pos==="above")ty=s.y-22;else if(pos==="below")ty=s.y+32;else if(pos==="right"){tx=s.x+18;ty=s.y+5;a="start"}else if(pos==="left"){tx=s.x-18;ty=s.y+5;a="end"}if(!vert&&pos==="above"&&s===main[0]){a="start";tx=s.x-4}return `<text x="${tx}" y="${ty}" text-anchor="${a}">${esc(s.n)}</text>`};
let o=`<path d="${path}" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>`;
o+=`<path d="${pamPath}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>`;
if(cert)o+=`<path d="${cert}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-dasharray="6 6"/><text x="${main[2].x+56}" y="${H*0.7+22}" style="fill:var(--soft)">Certification loop</text>`;
o+=[...main,...ends,pam].map(st).join("");
const POS=["above","below","above","above","above"];o+=main.map((s,i)=>lab(s,vert?"right":POS[i])).join("");
o+=ends.map(e=>lab(e,vert?"right":"right").replace(`x="${e.x+18}"`,`x="${e.x+16}"`)).join("");
o+=lab(pam,"right");
o+=`<circle id="tok" r="7" fill="var(--accent)" cx="${main[0].x}" cy="${main[0].y}"/>`;
svg.innerHTML=o;
const tok=svg.querySelector("#tok");
if(!played&&!reduce){played=true;const pts=[...main.map(s=>[s.x,s.y]),[ends[0].x,ends[0].y]];let t0=null;const dur=3200;const stepf=ts=>{if(!t0)t0=ts;const p=Math.min(1,(ts-t0)/dur),f=p*(pts.length-1),i=Math.min(pts.length-2,Math.floor(f)),r=f-i;const a=pts[i],b=pts[i+1];if(document.body.contains(tok)){tok.setAttribute("cx",a[0]+(b[0]-a[0])*r);tok.setAttribute("cy",a[1]+(b[1]-a[1])*r)}if(p<1)requestAnimationFrame(stepf)};requestAnimationFrame(stepf)}else{tok.setAttribute("cx",ends[0].x);tok.setAttribute("cy",ends[0].y)}
};
const ro=new ResizeObserver(draw);ro.observe(box);
const go=g=>{show(+g.dataset.st);document.getElementById("how").scrollIntoView({behavior:reduce?"auto":"smooth"});tabs.children[+g.dataset.st].focus({preventScroll:true})};
svg.addEventListener("click",e=>{const g=e.target.closest(".st");if(g)go(g)});
svg.addEventListener("keydown",e=>{const g=e.target.closest(".st");if(g&&(e.key==="Enter"||e.key===" ")){e.preventDefault();go(g)}});

}
