import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const bundle=await build({entryPoints:['app.tsx'],bundle:true,jsx:'automatic',minify:true,write:false})
const template=readFileSync('template.html','utf8')
writeFileSync('../public/index.html',template.replace('__FIELDSTOCK_BUNDLE__',()=>bundle.outputFiles[0].text))
