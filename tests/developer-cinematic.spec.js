import { test, expect } from '@playwright/test';
const game = "hollow-house";
const fixture = { schema:'arora-developer-campaign-v1', build:'0.10-b4', game, title:'Synthetic developer QA campaign', chapters:Array.from({length:10},(_,i)=>({id:game+'-'+String(i+1).padStart(2,'0'),title:'QA Chapter '+(i+1),scene:'Fictional test scene',question:'Select the verified test key',answer:'QA correct '+(i+1),hint:'Use test evidence',brief:'Synthetic trace',route:'Select test key',consequence:'QA complete '+(i+1),evidence:['Synthetic evidence'],options:['QA correct '+(i+1),'QA incorrect']})) };
const upload=(page,x)=>page.getByLabel('Import private campaign JSON').setInputFiles({name:'fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(x))});
test('local developer resource import, master key search, solve and mobile layout',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/developer-campaign.html');
  await expect(page.getByRole('heading',{name:'Open sealed campaign'})).toBeVisible();
  await expect(page.getByText('QA correct 1',{exact:true})).toHaveCount(0);
  await upload(page,{...fixture,game:'wrong-game'});
  await expect(page.getByRole('status')).toContainText('Import rejected');
  await upload(page,fixture);
  await page.getByRole('button',{name:'Enter the archive',exact:true}).click();
  await expect(page.getByText('Exact answer: QA correct 1',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Apply correct answer (assisted)',exact:true}).click();
  await expect(page.locator('#feedback')).toContainText('QA complete 1');
  await page.getByRole('button',{name:"The Midnight Codex",exact:true}).first().click();
  await page.getByPlaceholder('Search chapters, clues or answers').fill('QA Chapter 10');
  await expect(page.getByText('KEY · QA correct 10',{exact:true})).toBeVisible();
  await page.setViewportSize({width:390,height:844});
  await expect(page.getByText('KEY · QA correct 10',{exact:true})).toBeVisible();
  expect(errors).toEqual([]);
});


test('all Obsidian themes toggle and persist without loading private campaign data',async({page})=>{
  await page.goto('/developer-campaign.html');
  const selector=page.getByLabel('Visual theme',{exact:true});
  await expect(selector).toHaveValue('original');
  for(const variant of ['obsidian-green','obsidian-orange','obsidian-gold','original']){
    await selector.selectOption(variant);
    await expect(page.locator('body')).toHaveAttribute('data-theme',variant);
  }
  await selector.selectOption('obsidian-gold');
  await page.reload();
  await expect(selector).toHaveValue('obsidian-gold');
  await expect(page.locator('body')).toHaveAttribute('data-theme','obsidian-gold');
  await expect(page.getByRole('heading',{name:'Open sealed campaign'})).toBeVisible();
});
