(() => {
  const room=document.querySelector('#world'), layer=room.querySelector('.room-layer'), stage=room.querySelector('.room-stage');
  const skills=window.OKI_SKILLS, byId=new Map(skills.map(i=>[i.id,i]));
  const backdrop=document.createElement('button');backdrop.className='cabinet-backdrop';backdrop.hidden=true;backdrop.setAttribute('aria-label','关闭技能柜');
  const drawer=document.createElement('section');drawer.className='skill-drawer';drawer.hidden=true;drawer.setAttribute('role','dialog');drawer.setAttribute('aria-modal','true');drawer.setAttribute('aria-label','技能柜');
  drawer.innerHTML='<div class="cabinet-heading"><h2>技能柜</h2><button class="cabinet-close" aria-label="关闭技能柜">×</button></div><input class="cabinet-search" type="search" placeholder="搜索物件或技能" aria-label="搜索物件或技能"><div class="skill-categories" aria-label="技能分类"></div><div class="cabinet-body"></div>';
  const bar=document.createElement('div');bar.className='placement-bar';bar.hidden=true;bar.innerHTML='<span aria-live="polite"></span><button>取消</button>';
  room.append(backdrop,drawer,bar);
  let config,category='全部',query='',detail=null,placing=null;
  const body=drawer.querySelector('.cabinet-body'),search=drawer.querySelector('input');
  const categories=['全部',...new Set(skills.map(i=>i.category))];
  function placed(id){return Object.values(window.OkiRoomState.layout(config.id)).includes(id)}
  function thumb(item){const box=document.createElement('span');box.className='skill-thumb';const art=window.OkiFurniture.art(item);art.style.width=Math.min(1,item.crop[2]/item.crop[3])*100+'%';box.append(art);return box}
  function render(){
    const filters=drawer.querySelector('.skill-categories');
    if(!filters.childElementCount)for(const name of categories){const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed',String(category===name));b.onclick=()=>{category=name;detail=null;render()};filters.append(b)}
    [...filters.children].forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===category)));
    body.replaceChildren();body.scrollTop=0;
    if(detail){
      const item=byId.get(detail),back=document.createElement('button');back.className='cabinet-list-back';back.textContent='返回物件列表';back.onclick=()=>{const previous=detail;detail=null;render();body.querySelector('[data-skill="'+previous+'"]')?.focus()};body.append(back);
      const header=document.createElement('div');header.className='skill-detail-heading';header.append(thumb(item));const title=document.createElement('h3');title.textContent=item.name;header.append(title);body.append(header);
      const state=document.createElement('p');state.className='skill-detail-state';state.textContent=placed(item.id)?'已摆放在房间，也可调整位置。':'还在柜子里，随时可以使用或摆放。';body.append(state);
      for(const action of item.actions){const b=document.createElement('button');b.className='skill-use';b.textContent=action.label;b.dataset.action=action.id;b.onclick=()=>{close(false);window.OkiFurniture.useAction(action.id)};body.append(b)}
      const put=document.createElement('button');put.className='skill-place';put.textContent='放到房间';put.dataset.place=item.id;put.onclick=()=>startPlacement(item.id);body.append(put);return;
    }
    const term=query.normalize('NFKC').toLowerCase().trim();
    const found=skills.filter(i=>(category==='全部'||i.category===category)&&(!term||(i.name+' '+i.category+' '+i.actions.map(a=>a.label).join(' ')).normalize('NFKC').toLowerCase().includes(term)));
    if(!found.length){const p=document.createElement('p');p.className='cabinet-empty';p.textContent='没有找到物件，试试搜索技能名称。';body.append(p)}
    for(const item of found){
      const b=document.createElement('button');b.className='skill-row';b.dataset.skill=item.id;b.append(thumb(item));
      const text=document.createElement('span');text.className='skill-row-text';const name=document.createElement('strong');name.textContent=item.name;const desc=document.createElement('span');desc.textContent=item.actions.map(a=>a.label).join(' · ');text.append(name,desc);b.append(text);
      if(placed(item.id)){const badge=document.createElement('span');badge.className='skill-placed';badge.textContent='已摆放';b.append(badge)}
      b.onclick=()=>{detail=item.id;render();body.querySelector('.cabinet-list-back')?.focus({preventScroll:true})};body.append(b);
    }
  }
  function setInert(value){for(const s of ['.room-stage','.world-topbar','.world-heading','.room-controls','.room-cabinet'])room.querySelector(s).inert=value}
  function open(){
    cancelPlacement();window.OkiFurniture.close();window.OkiRoomPreview.reset();detail=null;render();
    room.classList.add('cabinet-open');backdrop.hidden=drawer.hidden=false;setInert(true);
    requestAnimationFrame(()=>drawer.querySelector('.cabinet-close').focus({preventScroll:true}));
  }
  function close(focus=true){drawer.hidden=backdrop.hidden=true;room.classList.remove('cabinet-open');setInert(false);if(focus)room.querySelector('.room-cabinet')?.focus({preventScroll:true})}
  function cancelPlacement(){placing=null;bar.hidden=true;room.classList.remove('is-placing');layer.querySelectorAll('.placement-target').forEach(b=>b.remove())}
  function saveError(){show('暂时无法保存');const p=document.createElement('p');p.textContent='浏览器本地存储不可用，房间布置尚未修改，请稍后重试。';panel.append(p)}
  function commit(itemId,slotId){
    if(!window.OkiRoomState.place(itemId,slotId,config.id))return saveError();
    cancelPlacement();if(dialog.open)dialog.close();room.querySelector('[data-object="'+itemId+'"]')?.classList.add('just-placed');
  }
  function choose(slotId){
    if(!placing||!window.OkiRoomPreview.canActivate)return;
    const itemId=placing,layout=window.OkiRoomState.layout(config.id),occupant=layout[slotId];
    if(occupant&&occupant!==itemId){
      show('替换物件？');const p=document.createElement('p');p.textContent=config.placementSlots[slotId].name+'已有「'+byId.get(occupant).name+'」，要换成「'+byId.get(itemId).name+'」吗？原物件会收回技能柜。';panel.append(p);
      const cancel=document.createElement('button');cancel.textContent='取消';cancel.dataset.replace='cancel';cancel.onclick=()=>dialog.close();
      const confirm=document.createElement('button');confirm.textContent='确认替换';confirm.dataset.replace='confirm';confirm.onclick=()=>commit(itemId,slotId);panel.append(cancel,confirm);
    }else commit(itemId,slotId);
  }
  function startPlacement(itemId){
    close(false);window.OkiFurniture.close();cancelPlacement();window.OkiRoomPreview.reset();placing=itemId;room.classList.add('is-placing');bar.hidden=false;bar.querySelector('span').textContent='为'+byId.get(itemId).name+'选择位置';
    for(const slotId of byId.get(itemId).slots){
      const slot=config.placementSlots[slotId],b=document.createElement('button');b.className='placement-target';b.dataset.slot=slotId;b.dataset.surface=slot.surface;b.style.left=slot.x*100+'%';b.style.top=slot.y*100+'%';b.textContent=slot.name;b.setAttribute('aria-label','放在'+slot.name);b.onclick=()=>choose(slotId);layer.append(b);
    }
  }
  function mount(cfg){
    config=cfg;
    layer.querySelectorAll('.room-cabinet').forEach(b=>b.remove());
    if(room.querySelector('.room-cabinet'))return;
    const b=document.createElement('button');b.className='room-cabinet';b.setAttribute('aria-label','???');
    b.style.setProperty('--cabinet-ui-right',(cfg.cabinet.right||.06)*100+'%');b.style.setProperty('--cabinet-ui-bottom',(cfg.cabinet.bottom||.038)*100+'%');b.style.setProperty('--cabinet-ui-width',(cfg.cabinet.width||.16)*100+'%');
    b.innerHTML='<svg viewBox="0 0 140 112" aria-hidden="true"><defs><linearGradient id="cabinet-wood" x2="1" y2="1"><stop stop-color="#f4d4ad"/><stop offset="1" stop-color="#d6ad88"/></linearGradient><linearGradient id="cabinet-purple" x2=".8" y2="1"><stop stop-color="#dac4e5"/><stop offset="1" stop-color="#b49ac7"/></linearGradient></defs><path d="m12 88 12 1-2 17H13Zm98 2 12-1-1 17h-9Z" fill="#bf9675"/><path d="M8 24 26 10h98l10 13v67q0 7-8 7H16q-8 0-8-8Z" fill="url(#cabinet-wood)" stroke="#d5b38f"/><path d="m8 24 18-14 108 13-17 13Z" fill="#f5d9b6"/><path d="M15 34h110v54q0 3-5 3H20q-5 0-5-5Z" fill="url(#cabinet-purple)" stroke="#e6d2ed"/><path d="M70 34v57" stroke="#9d80b4" stroke-opacity=".5"/><circle cx="61" cy="62" r="3" fill="#e9bc91"/><circle cx="79" cy="62" r="3" fill="#e9bc91"/></svg><span class="cabinet-label">技能柜</span>';
    b.onclick=()=>{if(!placing)open()};room.append(b);
  }
  search.oninput=()=>{query=search.value;detail=null;render()};drawer.querySelector('.cabinet-close').onclick=()=>close();backdrop.onclick=()=>close();bar.querySelector('button').onclick=cancelPlacement;
  drawer.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();close();return}
    if(e.key==='Tab'){const list=[...drawer.querySelectorAll('button,input')].filter(b=>!b.disabled&&b.getClientRects().length);const first=list[0],last=list.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&placing&&!dialog.open){e.preventDefault();cancelPlacement()}});
  window.addEventListener('hashchange',()=>{close(false);cancelPlacement()});
  window.addEventListener('oki:layout-change',e=>{if(!config||e.detail.roomId!==config.id)return;config.objects=window.OkiRoomState.objects(config.id);window.OkiFurniture.populate(config);if(!drawer.hidden)render()});
  window.OkiCabinet={mount,open,close,startPlacement,cancelPlacement,get isPlacing(){return !!placing}};
})();
