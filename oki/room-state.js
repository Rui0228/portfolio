/* Small, versioned localStorage state. Assets never get copied into storage. */
(() => {
  const key='oki-room-layout-v1', skills=new Map(window.OKI_SKILLS.map(i=>[i.id,i]));
  let saved={};try{const value=JSON.parse(localStorage.getItem(key));if(value?.version===1&&value.rooms&&typeof value.rooms==='object')saved=value.rooms}catch{}
  const rooms={};
  for(const [id,config] of Object.entries(window.OKI_ROOMS)){
    const source=Object.hasOwn(saved,id)?saved[id]:config.initialLayout||{}, clean={},seen=new Set();
    if(source&&typeof source==='object')for(const [slot,item] of Object.entries(source)){
      if(config.placementSlots?.[slot]&&skills.get(item)?.slots.includes(slot)&&!seen.has(item)){clean[slot]=item;seen.add(item)}
    }
    rooms[id]=clean;
  }
  function commit(id,next){
    const all={...rooms,[id]:next};
    try{localStorage.setItem(key,JSON.stringify({version:1,rooms:all}))}catch{return false}
    rooms[id]=next;window.dispatchEvent(new CustomEvent('oki:layout-change',{detail:{roomId:id}}));return true;
  }
  function objects(id){const cfg=window.OKI_ROOMS[id];return Object.entries(rooms[id]||{}).map(([slotId,itemId])=>({...cfg.placementSlots[slotId],...skills.get(itemId),slotId,width:skills.get(itemId).roomWidth}))}
  window.OkiRoomState={key,
    layout:(id='livingRoom')=>({...rooms[id]}),
    objects,
    place(itemId,slotId,id='livingRoom'){
      if(!window.OKI_ROOMS[id]?.placementSlots[slotId]||!skills.get(itemId)?.slots.includes(slotId))return false;
      const next={...rooms[id]};for(const slot of Object.keys(next))if(next[slot]===itemId)delete next[slot];next[slotId]=itemId;return commit(id,next);
    },
    withdraw(itemId,id='livingRoom'){const next={...rooms[id]};for(const slot of Object.keys(next))if(next[slot]===itemId)delete next[slot];return commit(id,next)}
  };
  for(const [id,cfg] of Object.entries(window.OKI_ROOMS))cfg.objects=objects(id);
})();
