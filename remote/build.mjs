import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
const asset=ext=>readFileSync('../assets/'+readdirSync('../assets').find(x=>x.endsWith(ext)),'utf8')
writeFileSync('editor.mjs','export default '+JSON.stringify(readFileSync('widget.html','utf8').replace('/*STYLE*/',()=>asset('.css')).replace('/*EDITOR*/',()=>asset('.js'))))
