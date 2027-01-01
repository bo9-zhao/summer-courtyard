// Optional browser check. Run node build.mjs first.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const path = require('node:path')
;(async () => {
  const browser = await chromium.launch({
    headless:true, executablePath:process.env.BROWSER_EXE || undefined,
    args:['--enable-unsafe-swiftshader']
  })
  try {
    const page = await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
    const errors = []
    page.on('pageerror',error=>errors.push(error.message))
    page.on('request',req=>{if (/^https?:/.test(req.url())) errors.push(req.url())})
    await page.goto(pathToFileURL(path.join(__dirname,'dist','game.html')).href)
    await page.waitForSelector('#load',{state:'detached',timeout:60000})
    const tap = name=>page.getByRole('button',{name,exact:true}).tap({timeout:10000})
    assert.equal(await page.locator('#nav button').count(),9)
    assert(await page.isVisible('#tools #gardenGo'))
    assert.deepEqual(await page.evaluate(()=>[Object.keys(maps).length,yardLife.pets.length,document.body.scrollWidth]),[99,4,390])
    await tap('唤狗')
    await tap('大金毛')
    await tap('摸摸')
    await page.waitForFunction(()=>yardLife.pets[0].pet>0,null,{timeout:40000})
    await tap('跟着我')
    await tap('唤狗')
    await tap('小土狗')
    await tap('跟着我')
    assert.deepEqual(await page.evaluate(()=>yardLife.pets.slice(0,2).map(p=>p.follow)),[true,true])
    await page.setViewportSize({width:844,height:390})
    await tap('往回看')
    assert(await page.evaluate(()=>idx===4 && visiblePath(10.6,12.53,1.25,13.55)))
    assert(await page.evaluate(()=>wellTreeZ===J && !room(wellTreeX,J) && room(wellTreeX,22.08)
      && visiblePath(7.6,22.08,11.5,22.08) && points.every(([,i,j])=>room(i,j))))
    assert.deepEqual(errors,[])
    console.log('OK: 99 textures, 10 views, 4 animals, touch, petting, following, brick path')
  } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
