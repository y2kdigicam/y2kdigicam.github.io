import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js'
import {StdioServerTransport} from '@modelcontextprotocol/sdk/server/stdio.js'
import {chromium} from 'playwright-core'
import {z} from 'zod'
import {isAbsolute,parse} from 'node:path'
import {stat,copyFile,constants} from 'node:fs/promises'
import {randomUUID} from 'node:crypto'
import {fileURLToPath} from 'node:url'

const server=new McpServer({name:'y2kdigicam',version:'1.0.0'})
const presets=['Y2K Digicam','CCD/99 — Night Fisheye','Fisheye ’99','CCD/99 — Daylight to Night','CCD/99 — Exact Reference 480×854','MiniDV — Handheld Street','Neon Glow','16mm Color Burn','crt base']
const reply=value=>({content:[{type:'text',text:JSON.stringify(value)}]})
server.registerTool('list_presets',{description:'List built-in CCD/99 looks',annotations:{readOnlyHint:true}},async()=>reply(presets))
server.registerTool('render_media',{
 description:'Apply a CCD/99 preset locally. Creates a new PNG from a photo or MP4 from a video alongside the input. Chrome required.',
 inputSchema:{
  input:z.string().describe('Absolute local JPEG, PNG, WebP, MOV, MP4 or WebM path'),
  preset:z.enum(presets).default(presets[0]),
  aspect:z.enum(['Original','9:16','3:4','4:5','1:1','4:3','3:2','16:9','21:9','preset']).default('Original')
 },annotations:{destructiveHint:false}
},async({input,preset,aspect})=>{
 let browser
 try{
  const {dir,name,ext}=parse(input)
  if(!isAbsolute(input)||!/^\.(jpe?g|png|webp|mov|mp4|webm)$/i.test(ext)||!(await stat(input)).isFile())throw Error('Expected an absolute path to supported media')
  const video=/^\.(mov|mp4|webm)$/i.test(ext)
  browser=await chromium.launch({channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1500,height:950},serviceWorkers:'block'})
  const origin='https://y2kdigicam.github.io'
  await page.route('**/*',route=>{
   const url=new URL(route.request().url())
   if(url.origin!==origin||!(url.pathname==='/'||/^\/assets\/index-[\w-]+\.(css|js)$/.test(url.pathname)))return route.abort()
   return route.fulfill({path:fileURLToPath(new URL('..'+(url.pathname==='/'?'/index.html':url.pathname),import.meta.url))})
  })
  page.setDefaultTimeout(15000)
  await page.goto(origin)
  await page.locator('input[type=file]').first().setInputFiles(input)
  await page.getByText(/Source:\s*\d+×/).first().waitFor()
  const click=name=>page.getByRole('button',{name,exact:true}).click()
  await click('Presets')
  await click(preset)
  if(aspect!=='preset')await click(aspect)
  await click('Export')
  const [download]=await Promise.all([page.waitForEvent('download',{timeout:600000}),click('Render & Download')])
  const suffix=video?'.mp4':'.png'
  if(!download.suggestedFilename().endsWith(suffix))throw Error('Unexpected export format')
  const output=dir+'/'+name+'-ccd99-'+randomUUID().slice(0,8)+suffix
  await copyFile(await download.path(),output,constants.COPYFILE_EXCL)
  return reply({output,preset,aspect,bytes:(await stat(output)).size})
 }catch(error){return {...reply({error:error.message}),isError:true}}
 finally{await browser?.close()}
})
await server.connect(new StdioServerTransport())
