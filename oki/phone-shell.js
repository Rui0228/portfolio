/* Standalone presentation shell. The app lives unchanged in prototype.html. */
(() => {
  const smallScreen=matchMedia('(max-width:600px)').matches;
  const mobileDevice=navigator.userAgentData?.mobile || /Android|iPhone|iPod/i.test(navigator.userAgent);
  if(smallScreen||mobileDevice){
    document.documentElement.classList.add('mobile-direct');
    location.replace('prototype.html'+location.search+location.hash);
    return;
  }
  function start(){
    const stage=document.querySelector('.device-stage'),device=document.querySelector('.device'),frame=document.querySelector('iframe');
    function fit(){
      const scale=Math.max(.1,Math.min(1,(innerWidth-64)/410,(innerHeight-64)/800));
      stage.style.width=410*scale+'px';stage.style.height=800*scale+'px';device.style.setProperty('--device-scale',scale);
    }
    fit();window.addEventListener('resize',fit);
    frame.src='prototype.html'+location.search+location.hash;
    frame.addEventListener('load',()=>{
      frame.contentWindow.addEventListener('hashchange',()=>{
        const hash=frame.contentWindow.location.hash;
        if(location.hash!==hash)history.replaceState(null,'',location.pathname+location.search+hash);
      });
    });
    window.addEventListener('hashchange',()=>{
      if(frame.contentWindow.location.hash!==location.hash)frame.contentWindow.location.hash=location.hash;
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
