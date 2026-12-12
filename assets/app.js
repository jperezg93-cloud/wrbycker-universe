(() => {
  const links=[...document.querySelectorAll("[data-nav]")];
  const sections=links.map(link=>document.getElementById(link.dataset.nav)).filter(Boolean);
  const setActive=(id)=>links.forEach(link=>{const active=link.dataset.nav===id;link.classList.toggle("active",active);if(active)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current");});
  // The last section can be shorter than the viewport, especially on tablets.
  let scheduled = false;
  function updateActive() {
    scheduled = false;
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const current = atEnd ? sections.at(-1) :
      sections.filter(section => section.getBoundingClientRect().top <= innerHeight * .35).pop();
    setActive((current || sections[0]).id);
  }
  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(updateActive);
  }
  addEventListener("scroll", scheduleUpdate, { passive: true });
  addEventListener("resize", scheduleUpdate);
  addEventListener("pageshow", scheduleUpdate);
  updateActive();

  let deferredPrompt=null;
  const installButton=document.getElementById("install-universe");
  window.addEventListener("beforeinstallprompt",(event)=>{
    event.preventDefault();
    deferredPrompt=event;
    if(installButton) installButton.hidden=false;
  });
  if(installButton) installButton.addEventListener("click",async()=>{
    if(!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt=null;
    installButton.hidden=true;
  });
  if("serviceWorker" in navigator && location.protocol==="https:"){
    window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js",{scope:"./"}).catch(()=>{}));
  }
})();