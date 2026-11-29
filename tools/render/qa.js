const puppeteer=require('puppeteer-core');
(async()=>{
 const b=await puppeteer.launch({executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:'new',args:['--no-sandbox']});
 const p=await b.newPage(); await p.setViewport({width:1280,height:900}); const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 for(const path of ['index.html','shop.html','categories.html','product.html?id=halo-lamp','contact.html','videos.html','checkout.html','account.html','track.html','admin.html']){await p.goto('http://127.0.0.1:8099/'+path,{waitUntil:'networkidle0'}); if(await p.$('#main')===null)throw Error('no main '+path);}
 await p.goto('http://127.0.0.1:8099/product.html?id=halo-lamp',{waitUntil:'networkidle0'});
 await p.$eval('[data-add="halo-lamp"]',e=>e.click()); await p.$eval('[data-open="cart"]',e=>e.click()); await p.waitForSelector('#drawerFoot a[href="checkout.html"]'); await p.$eval('#drawerFoot a[href="checkout.html"]',e=>e.click());
 await p.waitForSelector('[data-flow="quote"]'); await p.type('[name="name"]','QA Person');await p.type('[name="email"]','qa@example.test');await p.click('[data-flow="quote"] button[type="submit"]');
 await p.waitForSelector('h2'); const ref=await p.$eval('h2',e=>e.textContent.match(/MR-[A-Z0-9]+/)[0]);
 await p.goto('http://127.0.0.1:8099/track.html?id='+ref,{waitUntil:'networkidle0'});await p.type('[name="email"]','qa@example.test');await p.click('[data-flow="track"] button');await p.waitForFunction(()=>document.querySelector('#trackResult').textContent.includes('Saved locally'));
 await p.goto('http://127.0.0.1:8099/account.html',{waitUntil:'networkidle0'}); await p.type('[name="name"]','QA Person');await p.type('[name="email"]','qa@example.test');await p.click('[data-flow="profile"] button');
 await p.goto('http://127.0.0.1:8099/videos.html',{waitUntil:'networkidle0'});await p.$eval('.vcard',e=>e.click());await p.waitForSelector('.video-player.is-open video');
 await p.goto('http://127.0.0.1:8099/contact.html',{waitUntil:'networkidle0'});await p.type('#c-name','QA Person');await p.type('#c-email','qa@example.test');await p.type('#c-msg','Test enquiry');await p.$eval('form[data-demo] button[type="submit"]',e=>e.click());
 await p.goto('http://127.0.0.1:8099/admin.html',{waitUntil:'networkidle0'});await p.$eval('[data-tab="products"]',e=>e.click());await p.type('[data-product="halo-lamp"] [name="tagline"]','Local QA edit');await p.$eval('[data-product="halo-lamp"] button',e=>e.click());
 await p.setViewport({width:390,height:844}); for(const path of ['checkout.html','account.html','track.html','admin.html','videos.html']){await p.goto('http://127.0.0.1:8099/'+path,{waitUntil:'networkidle0'});const w=await p.evaluate(()=>({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));if(w.scroll>w.client+1)throw Error('horizontal overflow '+path+' '+JSON.stringify(w));}
 console.log(JSON.stringify({ref, errors},null,2)); await b.close(); if(errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
