import html from '../editor.mjs'
const presets=['Y2K Digicam','CCD/99 — Night Fisheye','Fisheye ’99','CCD/99 — Daylight to Night','CCD/99 — Exact Reference 480×854','MiniDV — Handheld Street','Neon Glow','16mm Color Burn','crt base']
const uri='ui://widget/y2k-v4.html',mimeType='text/html;profile=mcp-app'
const resource={uri,mimeType,name:'Y2K Digicam'}
const common={annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false},securitySchemes:[{type:'noauth'}]}
const tools=[
 {...common,name:'list_presets',description:'List available Y2K Digicam presets.',inputSchema:{type:'object',properties:{},additionalProperties:false}},
 {...common,name:'open_editor',description:'Open the interactive Y2K photo and video renderer with a selected preset. The user chooses a device file in the widget and downloads the result.',inputSchema:{type:'object',properties:{preset:{type:'string',enum:presets}},additionalProperties:false},_meta:{ui:{resourceUri:uri},'openai/outputTemplate':uri}}
]
const content=text=>({content:[{type:'text',text}]})
export default function handler(req,res){
 if(req.method!=='POST')return res.setHeader('Allow','POST').status(405).end()
 const {jsonrpc,id,method,params:p}=req.body||{}
 const send=result=>res.json({jsonrpc:'2.0',id,...result})
 const error=(code,message)=>send({error:{code,message}})
 const ok=result=>send({result})
 if(jsonrpc!=='2.0'||typeof method!=='string')return error(-32600,'Invalid request')
 if(id===undefined)return res.status(202).end()
 switch(method){
 case 'initialize':return ok({protocolVersion:['2024-11-05','2025-03-26','2025-06-18','2025-11-25'].includes(p?.protocolVersion)?p.protocolVersion:'2025-11-25',capabilities:{tools:{},resources:{}},serverInfo:{name:'y2kdigicam',version:'1.0.0'}})
 case 'ping':return ok({})
 case 'tools/list':return ok({tools})
 case 'resources/list':return ok({resources:[resource]})
 case 'resources/templates/list':return ok({resourceTemplates:[]})
 case 'resources/read':return p?.uri===uri?ok({contents:[{...resource,text:html.replace('__PRESETS__',JSON.stringify(presets)),_meta:{ui:{domain:'https://y2kdigicam.github.io',csp:{connectDomains:[],resourceDomains:[]}}}}]}):error(-32002,'Missing resource')
 case 'tools/call':{
 if(p?.name==='list_presets')return ok({...content(presets.join(', ')),structuredContent:{presets}})
 if(p?.name!=='open_editor')return error(-32602,'Unknown tool')
 const preset=p.arguments?.preset??presets[0]
 if(!presets.includes(preset))return error(-32602,'Invalid preset')
 return ok({...content('Choose a file in the editor and press Apply preset. Rendering requires an interactive MCP Apps client.'),structuredContent:{preset}})
 }
 default:return error(-32601,'Method not found')
 }
}
