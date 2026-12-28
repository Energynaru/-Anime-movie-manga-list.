const {app,BrowserWindow,protocol,net,shell}=require('electron');
const path=require('path'),{pathToFileURL}=require('url');
const root=path.join(__dirname,'www');
protocol.registerSchemesAsPrivileged([{scheme:'app',privileges:{standard:true,secure:true,supportFetchAPI:true}}]);
app.whenReady().then(async()=>{
  protocol.handle('app',(req)=>{
    const file=path.join(root,decodeURIComponent(new URL(req.url).pathname));
    if(!file.startsWith(root+path.sep))return new Response('',{status:404});
    return net.fetch(pathToFileURL(file).toString()).catch(()=>new Response('',{status:404}));
  });
  const shot=process.env.SHOTS;
  const win=new BrowserWindow({width:1280,height:800,useContentSize:true,autoHideMenuBar:true,title:'Anime Shelf'});
  win.webContents.setWindowOpenHandler(({url})=>{if(/^https:/.test(url))shell.openExternal(url);return{action:'deny'}});
  await win.loadURL('app://shelf/index.html');
  if(!shot)return;
  const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
  const snap=async(n)=>require('fs').writeFileSync(path.join(shot,n+'.png'),(await win.webContents.capturePage()).toPNG());
  await wait(5000);await snap('pc');
  win.setContentSize(390,780);await win.loadURL('app://shelf/index.html');await wait(5000);await snap('mobile');
  app.quit();
});
app.on('window-all-closed',()=>app.quit());
