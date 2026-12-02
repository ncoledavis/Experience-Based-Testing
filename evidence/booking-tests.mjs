import { chromium } from 'playwright-core';
const b = await chromium.launch({channel:'chrome'});
const U='http://localhost:5173';
const log=(...a)=>console.log(...a);
async function fresh(){const c=await b.newContext();return c.newPage();}
const bookings=async p=>p.locator('main p').allInnerTexts();
// E1 happy path
let p=await fresh(); await p.goto(U); await p.waitForSelector('text=Cozy Cabin');
await p.click('text=Add Booking');
const opts=await p.locator('select option').allInnerTexts(); log('E1 options',opts.length,opts[0]);
await p.fill('input[name=date]','2030-06-01'); await p.fill('input[name=guests]','2');
await p.click('text=Confirm Booking'); await p.click('nav >> text=Bookings');
log('E1 bookings',JSON.stringify(await bookings(p)));
// E2 select non-default
await p.click('text=Add Booking'); await p.selectOption('select','Luxury Villa');
await p.fill('input[name=date]','2030-06-02'); await p.click('text=Confirm Booking');
await p.click('nav >> text=Bookings'); log('E2',JSON.stringify(await bookings(p)));
// E3 empty date
p=await fresh(); await p.goto(U); await p.waitForSelector('text=Cozy Cabin'); await p.click('text=Add Booking');
await p.click('text=Confirm Booking'); await p.click('nav >> text=Bookings'); log('E3 empty date',JSON.stringify(await bookings(p)));
// E4 guests 0 / negative / blank / 1000 / decimal
for (const g of ['0','-3','','1000','2.5']){
 p=await fresh(); await p.goto(U); await p.waitForSelector('text=Cozy Cabin'); await p.click('text=Add Booking');
 await p.fill('input[name=date]','2030-06-01'); await p.fill('input[name=guests]',g);
 await p.click('text=Confirm Booking'); await p.click('nav >> text=Bookings'); log('E4 guests',JSON.stringify(g),JSON.stringify(await bookings(p)));}
// E5 past date
p=await fresh(); await p.goto(U); await p.waitForSelector('text=Cozy Cabin'); await p.click('text=Add Booking');
await p.fill('input[name=date]','2000-01-01'); await p.click('text=Confirm Booking'); await p.click('nav >> text=Bookings'); log('E5 past',JSON.stringify(await bookings(p)));
// E6 direct URL to add booking (no Home visit)
p=await fresh(); await p.goto(U+'/bookings/add'); await p.waitForTimeout(800);
log('E6 options on direct load',(await p.locator('select option').count()));
// E7 reload persistence
p=await fresh(); await p.goto(U); await p.waitForSelector('text=Cozy Cabin'); await p.click('text=Add Booking');
await p.fill('input[name=date]','2030-06-01'); await p.click('text=Confirm Booking'); await p.click('nav >> text=Bookings');
await p.reload(); await p.waitForTimeout(500); log('E7 after reload',JSON.stringify(await bookings(p)));
// E8 double submit / duplicates
p=await fresh(); await p.goto(U); await p.waitForSelector('text=Cozy Cabin'); await p.click('text=Add Booking');
await p.fill('input[name=date]','2030-06-01'); await p.click('text=Confirm Booking'); await p.click('text=Confirm Booking');
log('E8 form after submit date value',JSON.stringify(await p.inputValue('input[name=date]')));
await p.click('nav >> text=Bookings'); log('E8',JSON.stringify(await bookings(p)));
// E9 empty bookings page
p=await fresh(); await p.goto(U+'/bookings'); log('E9 empty bookings text',JSON.stringify(await p.locator('main').innerText()));
// E10 feedback after submit
p=await fresh(); await p.goto(U); await p.waitForSelector('text=Cozy Cabin'); await p.click('text=Add Booking');
await p.fill('input[name=date]','2030-06-01'); await p.click('text=Confirm Booking');
log('E10 url after submit',p.url(),'| main text:',JSON.stringify((await p.locator('main').innerText()).slice(0,200)));
// E11 booking page shows price/total?
// E12 rentals API down
p=await fresh(); await p.route('**/localhost:3001/**',r=>r.abort()); await p.goto(U+'/'); await p.waitForTimeout(800);
log('E12 api down: cards',await p.locator('main img').count());
await b.close();
