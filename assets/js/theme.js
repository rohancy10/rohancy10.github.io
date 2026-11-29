(()=>{const b=document.getElementById("mode");if(!b)return;const r=document.documentElement,mq=matchMedia("(prefers-color-scheme: dark)");
const cur=()=>r.dataset.theme||(mq.matches?"dark":"light");
const sync=()=>{const d=cur()==="dark";b.setAttribute("aria-label",d?"Switch to light mode":"Switch to dark mode");b.dataset.on=d?"dark":"light"};
b.addEventListener("click",()=>{const n=cur()==="dark"?"light":"dark";r.dataset.theme=n;try{localStorage.setItem("theme",n)}catch(e){}sync()});
mq.addEventListener("change",sync);sync()})();
