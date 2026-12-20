// Render the live map module without the private character pack or game build.
import {build} from 'vite'
import {chromium} from 'playwright-core'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const bundle=await build({configFile:false,publicDir:false,logLevel:'error',
  build:{write:false,minify:false,target:'esnext',rollupOptions:{
    input:fileURLToPath(new URL('./visual.js',import.meta.url)),
    output:{inlineDynamicImports:true}
  }}})
const browser=await chromium.launch({
  ...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),
  args:['--enable-unsafe-swiftshader']
})
try{
  const page=await browser.newPage({viewport:{width:1024,height:640}})
  page.on('pageerror',err=>console.error(err.message))
  await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<body style="margin:0"></body>'}))
  await page.goto('http://localhost/?map=melbourne')
  await page.addScriptTag({type:'module',content:bundle.output.find(item=>item.isEntry).code})
  await page.waitForFunction(()=>window.renderMap||window.mapFailure,null,{timeout:90000})
  const failure=await page.evaluate(()=>window.mapFailure)
  assert.ok(!failure,failure)
  const views=process.argv.slice(2)
  for(const name of views.length?views:['kings','quay','station']){
    const stats=await page.evaluate(view=>window.renderMap(view),name)
    assert.ok(stats.triangles>1000&&stats.range>20,JSON.stringify(stats))
    await page.screenshot({path:'out/melbourne-'+name+'.jpg',quality:90})
    console.log(name,stats)
  }
}finally{await browser.close()}
