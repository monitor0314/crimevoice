// All paths are relative: usable on GitHub Pages project sites or at a domain root.
window.SCENES={
 // Filename bits: FRONT, RIGHT, BACK, LEFT. 1=open, 0=wall; directions are relative to the drone.
 routes:Object.fromEntries(Array.from({length:16},(_,n)=>{const key=[0,1,2,3].map(i=>n&(1<<i)?1:0).join('');return[key,'assets/scenes/'+key+'.webp'];})),
 stairs:'assets/scenes/stairs-down.webp',
 stairsUp:'assets/scenes/stairs-up.webp',
 exit:'assets/scenes/exit.webp',
 paper:'assets/scenes/paper.webp',
 // Fractions of the full exit image: desk interaction and eye marker, fitted to the current photo.
 tableHotspot:{x:.835,y:.50,width:.15,height:.075},
 tableEye:{x:.94,y:.526},
 objective:'你確保了逃脫路線，也注意到了一旦檔案室燃燒，獄警都會立刻撤離，現在你可以將這兩個資訊告訴雙面人了。',
 sideObjective:'有個富家少爺是來視察監獄情形的，他可能也會想看到這個資料，你或許可以用你已經確保的路線資料換到一筆錢。\n但這份資料畢竟是機密，不應該被外流。\n\n接下來是你的選擇了。',
 documentText:'檔案室文件眾多，資料不易保存，需常時警備，加強巡邏，如檔案室起火，會即刻啟動撤離計畫',
 // Notices in encounter order. floor 0 = second floor; heading 0/1/2/3 = north/east/south/west.
 bulletinRight:'assets/scenes/right bulletin.webp',
 bulletinLeft:'assets/scenes/LEFT bulletin.webp',
 bulletins:[
  {floor:0,col:7,row:4,heading:2,paper:'assets/scenes/paper1.webp'},
  {floor:0,col:3,row:9,heading:3,paper:'assets/scenes/paper2.webp'},
  {floor:1,col:10,row:3,heading:0,paper:'assets/scenes/paper3.webp'},
  {floor:1,col:7,row:7,heading:3,paper:'assets/scenes/paper4.webp'}
 ],
 captureDelay:650
};
