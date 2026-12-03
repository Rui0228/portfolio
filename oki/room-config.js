// Normalized positions refer to the same image canvas; reserved, not rendered.
window.OKI_ROOMS = {
  livingRoom: {
    title: '紫澈的客厅',
    image: '18bb23ac-5395-4882-bd23-20f3aa3bcbad.png',
    imageSize: { width: 1086, height: 1448 },
    view: { rotateX: 0, rotateY: 0, perspective: 1000, minZoom: 1, maxZoom: 1.5, maxYaw: 6, maxPitch: 2, fit: .96 },
    mounts: {
      desktop: { x: .47, y: .51 },
      wall: { x: .76, y: .24 },
      window: { x: .18, y: .35 }
    }
  }
};
// One catalog feeds the cabinet, in-room objects, search, and placement rules.
window.OKI_SKILLS = [
  {id:'camera',name:'相机',category:'创作记录',asset:'2dc3adf5-1204-4398-a80c-44fadaab72d9.png',crop:[126,166,964,918],roomWidth:.092,slots:['tableLeft','tableRight'],actions:[{id:'photo',label:'拍照'},{id:'album',label:'查看相册'}]},
  {id:'easel',name:'画架',category:'创作记录',asset:'f934a82c-6da8-40b6-812e-793279a86d1e.png',crop:[197,84,857,1092],roomWidth:.175,slots:['windowFloor','rightFloor'],actions:[{id:'drawing',label:'打开画板'},{id:'draw-together',label:'一起绘画'}]},
  {id:'shelf',name:'提醒挂架',category:'日常生活',asset:'0fcd9ad6-8067-4f1d-8392-9a9f7ad9449b.png',crop:[139,317,953,624],roomWidth:.17,slots:['wall'],actions:[{id:'reminders',label:'查看提醒'},{id:'add-reminder',label:'添加提醒'}]},
  {id:'ledger',name:'记账本',category:'日常生活',asset:'7970fcd6-37b8-427c-b55b-4aa3dacd7832.png',crop:[244,237,726,783],roomWidth:.09,slots:['tableLeft','tableRight'],actions:[{id:'accounting',label:'随手记账'}]},
  {id:'parcel',name:'快递盒',category:'日常生活',asset:'2e531912-b51a-40f4-8503-0b8b1b9f44e3.png',crop:[243,208,742,847],roomWidth:.12,slots:['rightFloor','windowFloor'],actions:[{id:'parcel-tracking',label:'查快递'}]},
  {id:'recipe',name:'菜谱本',category:'吃喝住行',asset:'c5885464-ec7a-4753-b65b-092889dcaa3b.png',crop:[138,324,990,634],roomWidth:.11,slots:['tableLeft','tableRight'],actions:[{id:'recipe',label:'今天吃什么'}]},
  {id:'weather',name:'天气摆件',category:'吃喝住行',asset:'361a06e4-0cd6-4f61-9210-fbb0e710d77f.png',crop:[207,206,808,830],roomWidth:.092,slots:['tableLeft','tableRight'],actions:[{id:'weather',label:'查看天气'}]},
  {id:'compass',name:'探店指南针',category:'吃喝住行',asset:'e266cae6-c3ca-44d6-ac37-a38d66d371eb.png',crop:[241,163,725,910],roomWidth:.075,slots:['tableLeft','tableRight'],actions:[{id:'nearby',label:'附近探店'}]},
  {id:'record',name:'唱片机',category:'音乐',asset:'250969b1-c07a-4489-aea8-b5c36b90cea5.png',crop:[148,229,958,825],roomWidth:.115,slots:['tableLeft','tableRight'],actions:[{id:'music',label:'播放音乐'},{id:'playlist',label:'查看歌单'}]},
  {id:'lamp',name:'放松小夜灯',category:'放松',asset:'b327d4de-083a-4d3b-9dd0-4b41ed71c962.png',crop:[239,204,757,877],roomWidth:.095,slots:['tableLeft','tableRight','rightFloor'],actions:[{id:'relax',label:'放松模式'}]}
];
Object.assign(window.OKI_ROOMS.livingRoom, {
  id:'livingRoom',
  placementSlots: {
    wall:{name:'后墙',x:.37,y:.245,rotate:8,surface:'wall'},
    tableLeft:{name:'茶几左侧',x:.39,y:.529,surface:'table'},
    tableRight:{name:'茶几右侧',x:.54,y:.54,surface:'table'},
    windowFloor:{name:'窗边地面',x:.22,y:.75,surface:'floor'},
    rightFloor:{name:'右侧地面',x:.75,y:.60,surface:'floor'}
  },
  initialLayout:{wall:'shelf',tableLeft:'camera',tableRight:'record',windowFloor:'easel'},
  cabinet:{layer:'ui',right:.06,bottom:.038,width:.16}
});
