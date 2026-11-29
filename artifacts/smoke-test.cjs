const {chromium}=require(process.env.PW_PATH);
const fs=require('fs');
const sharp=require('sharp');
(async()=>{
 fs.mkdirSync('artifacts',{recursive:true});
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
 let codeId;
 try {
 const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://localhost:3000',{waitUntil:'networkidle',timeout:120000});
 await page.waitForTimeout(1200);
 await page.screenshot({path:'artifacts/desktop.png',fullPage:true});
 console.log('DESKTOP',await page.title(),await page.locator('.stat-value').allTextContents());
 console.log('DESKTOP_LAYOUT',await page.evaluate(()=>({width:innerWidth,body:document.body.scrollWidth,tableTop:document.querySelector('.qr-table-card').getBoundingClientRect().top,chartHeight:document.querySelector('.scan-chart').getBoundingClientRect().height})));
 const slug='QA-'+Date.now().toString(36).toUpperCase();
 await page.getByRole('button',{name:'Create QR code',exact:true}).first().click();
 await page.locator('#campaign-name').fill('QA connection test');
 await page.locator('#campaign-code').fill(slug);
 await page.locator('#campaign-destination').fill('https://example.com/original');
 await page.getByRole('dialog').getByRole('button',{name:'Create QR code',exact:true}).click();
 await page.getByRole('heading',{name:'Your next connection is ready.'}).waitFor({timeout:30000});
 await page.screenshot({path:'artifacts/create-preview.png',fullPage:false});
 let ws=await (await page.request.get('http://localhost:3000/api/workspace')).json();
 const code=ws.campaigns.find(c=>c.shortCode===slug); if(!code) throw new Error('Created QR not persisted'); codeId=code.id;
 let redirect=await page.request.get('http://localhost:3000/r/'+slug,{maxRedirects:0,headers:{'user-agent':'LocalReach QA mobile device'}});
 if(redirect.status()!==302||redirect.headers().location!=='https://example.com/original')throw new Error('Redirect failed');
 await page.request.get('http://localhost:3000/r/'+slug,{maxRedirects:0,headers:{'user-agent':'LocalReach QA mobile device'}});
 ws=await (await page.request.get('http://localhost:3000/api/workspace')).json();
 const counted=ws.campaigns.find(c=>c.id===code.id);
 if(counted.totalScans!==2||counted.uniqueScans!==1)throw new Error('Incorrect scan tracking '+JSON.stringify(counted));
 console.log('SCAN_COUNTS',counted.totalScans,counted.uniqueScans);
 const edit=await page.request.patch('http://localhost:3000/api/campaigns/'+code.id,{data:{destination:'https://example.com/updated'}}); if(!edit.ok())throw new Error('URL update failed');
 redirect=await page.request.get('http://localhost:3000/r/'+slug,{maxRedirects:0});
 if(redirect.headers().location!=='https://example.com/updated')throw new Error('Dynamic URL failed');
 for(const type of ['qr','barcode']){
  const svg=await page.request.get(`http://localhost:3000/api/campaigns/${code.id}/download?type=${type}&format=svg`);
  if(!svg.ok()||!(await svg.text()).includes('<svg'))throw new Error('SVG export failed '+type);
  const png=await page.request.get(`http://localhost:3000/api/campaigns/${code.id}/download?type=${type}&format=png`);
  if(!png.ok())throw new Error('PNG export failed '+type+' '+await png.text());
  const meta=await sharp(await png.body()).metadata();
  if(meta.density!==300)throw new Error('300 DPI missing');
  console.log('EXPORT',type,meta.width,meta.height,meta.density);
 }
 await page.request.patch('http://localhost:3000/api/campaigns/'+code.id,{data:{status:'Paused'}});
 redirect=await page.request.get('http://localhost:3000/r/'+slug,{maxRedirects:0}); if(redirect.status()!==410)throw new Error('Pause failed');
 await page.request.patch('http://localhost:3000/api/campaigns/'+code.id,{data:{status:'Scheduled',startsAt:new Date(Date.now()+86400000).toISOString()}});
 redirect=await page.request.get('http://localhost:3000/r/'+slug,{maxRedirects:0}); if(redirect.status()!==425)throw new Error('Scheduling failed');
 const report=await page.request.get('http://localhost:3000/api/share/'+ws.clients[0].shareToken); if(!report.ok())throw new Error('Public report API failed');
 const publicPage=await page.request.get('http://localhost:3000/share/'+ws.clients[0].shareToken); if(!publicPage.ok())throw new Error('Public report page failed');
 await page.request.delete('http://localhost:3000/api/campaigns/'+code.id); codeId=undefined;
 await page.getByRole('button',{name:'Close dialog',exact:true}).click();
 for(const name of ['Campaigns','Clients','Analytics','Scan activity','Settings','Help & resources']){
  await page.locator('.sidebar .nav-item').filter({hasText:name}).first().click();
  await page.waitForTimeout(200);
  console.log('NAV',name,await page.locator('.page-heading h1').textContent());
 }
 await page.locator('.sidebar').getByRole('button',{name:'Dashboard',exact:true}).click();
 await page.waitForTimeout(600);
 await page.setViewportSize({width:390,height:844});
 await page.screenshot({path:'artifacts/mobile.png',fullPage:true});
 const mobile=await page.evaluate(()=>({width:innerWidth,body:document.body.scrollWidth}));
 console.log('MOBILE_LAYOUT',mobile); if(mobile.body>mobile.width)throw new Error('Mobile page overflow');
 await page.getByRole('button',{name:'Open navigation'}).click();
 await page.locator('.sidebar .nav-item').filter({hasText:'Clients'}).click();
 if(!(await page.locator('.client-grid').isVisible()))throw new Error('Mobile navigation failed');
 console.log('BROWSER_ERRORS',errors);
 if(errors.length)throw new Error('Browser errors detected');
 console.log('ALL_SMOKE_TESTS_PASSED');
 } finally { if(codeId) await page.request.delete('http://localhost:3000/api/campaigns/'+codeId); await browser.close(); }
})().catch(e=>{console.error(e);process.exit(1)});
