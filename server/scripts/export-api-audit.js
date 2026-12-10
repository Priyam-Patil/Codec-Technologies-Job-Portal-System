// Documentation-only source/runtime registry verification. Never connects to MongoDB.
import fs from 'node:fs/promises';
import {createApp} from '../app.js';
import {discoverApiEndpoints} from './discover-api-endpoints.js';
const entries=await discoverApiEndpoints(),registered=[];
function walk(stack){for(const layer of stack){if(layer.route){for(const [method,enabled] of Object.entries(layer.route.methods))if(enabled)registered.push({method:method.toUpperCase(),leaf:layer.route.path,handlers:layer.route.stack.map(item=>item.name)});}else if(layer.handle?.stack)walk(layer.handle.stack);}}
walk(createApp({identityMiddleware:(req,res,next)=>next()}).router.stack);
if(registered.length!==entries.length)throw Error('Source/runtime endpoint counts differ; audit required');
if(JSON.stringify(registered.map(x=>x.method).sort())!==JSON.stringify(entries.map(x=>x.method).sort()))throw Error('Source/runtime method counts differ');
await fs.mkdir(new URL('../../.qa/',import.meta.url),{recursive:true});
await fs.writeFile(new URL('../../.qa/registered-api-endpoints.json',import.meta.url),JSON.stringify({count:entries.length,methods:registered.reduce((a,e)=>(a[e.method]=(a[e.method]||0)+1,a),{}),entries,registered},null,2));
console.log(`Verified ${entries.length} explicitly registered source/runtime methods; implicit HEAD/OPTIONS are not extra business routes.`);
