const menu=document.getElementById("menu-toggle");
const navigation=document.getElementById("main-nav");
const header=menu.closest("header");
const compact=matchMedia("(max-width: 1079px)");
function setMenu(open,{focus=false}={}) {
  header.classList.toggle("menu-open",open);
  menu.setAttribute("aria-expanded",String(open));
  if (focus) menu.focus();
}
menu.addEventListener("click",()=>setMenu(menu.getAttribute("aria-expanded")!=="true"));
navigation.addEventListener("click",(event)=>{
  if (event.target.closest("a,button")) setMenu(false);
});
document.addEventListener("pointerdown",(event)=>{
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown",(event)=>{
  if (event.key==="Escape"&&header.classList.contains("menu-open")) setMenu(false,{focus:true});
});
header.addEventListener("focusout",(event)=>{
  if (event.relatedTarget&&!header.contains(event.relatedTarget)) setMenu(false);
});
compact.addEventListener("change",()=>setMenu(false));

const ignition=document.querySelector("#garage .start");
let animation, ignitionTimer;
ignition.addEventListener("click",(event)=>{
  if (event.metaKey||event.ctrlKey||event.altKey||event.shiftKey) return;
  const reduced=document.getElementById("motion").checked;
  const gauge=document.querySelector("#engine-rev span");
  animation?.cancel();
  if (!reduced) {
    document.body.classList.add("engine-igniting");
    clearTimeout(ignitionTimer);
    ignitionTimer=setTimeout(()=>document.body.classList.remove("engine-igniting"),850);
  }
  if (!reduced) animation=gauge.animate([
    {transform:"scaleX(.08)"},{transform:"scaleX(.83)",offset:.38},{transform:"scaleX(.28)"}
  ],{duration:1050,easing:"ease-out"});
});
