// Local-only static server; no dependencies or build process.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('./game/', import.meta.url));
const types: Record<string,string> = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.png':'image/png', '.jpg':'image/jpeg' };
createServer(async (request,response)=>{
 try {
  const name=decodeURIComponent(new URL(request.url || '/', 'http://localhost').pathname);
  const file=resolve(root, '.'+(name==='/'?'/index.html':name));
  if(!file.startsWith(resolve(root)+sep)) { response.writeHead(403).end(); return; }
  const bytes=await readFile(file);response.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'}).end(bytes);
 } catch { response.writeHead(404).end('Not found'); }
}).listen(8080,'127.0.0.1',()=>console.log('CrumbleWorks: http://localhost:8080'));
