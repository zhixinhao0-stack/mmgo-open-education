// Small, local-only adapter for the existing application's D1 / R2 bindings.
// No native npm addons and no background worker process.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { Readable } from 'node:stream';

export const env = {};
class Statement {
  constructor(db,sql,args=[]){this.db=db;this.sql=sql;this.args=args;}
  bind(...args){return new Statement(this.db,this.sql,args.map(v=>v===undefined?null:typeof v==='boolean'?Number(v):v));}
  execute(kind){
    const start=performance.now(),statement=this.db.prepare(this.sql);
    if(kind==='raw'){
      statement.setReturnArrays(true);
      return statement.all(...this.args);
    }
    const rows=kind==='all'?statement.all(...this.args):[];
    const meta=kind==='all'?{changes:0}:statement.run(...this.args);
    return {success:true,results:rows,meta:{changes:Number(meta.changes||0),last_row_id:Number(meta.lastInsertRowid||0),duration:performance.now()-start}};
  }
  async all(){return this.execute('all');}
  async run(){return this.execute('run');}
  async raw(){return this.execute('raw');}
  async first(column){const row=this.execute('all').results[0];return row?(column?row[column]:row):null;}
}
class LocalDatabase {
  constructor(root){fs.mkdirSync(root,{recursive:true});this.db=new DatabaseSync(path.join(root,'classroom.sqlite'));this.db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;');}
  prepare(sql){return new Statement(this.db,sql);}
  async batch(statements){
    this.db.exec('BEGIN IMMEDIATE');
    try{const result=statements.map(s=>/\bRETURNING\b|^\s*(SELECT|WITH|PRAGMA)\b/i.test(s.sql)?s.execute('all'):s.execute('run'));this.db.exec('COMMIT');return result;}
    catch(error){this.db.exec('ROLLBACK');throw error;}
  }
  async exec(sql){this.db.exec(sql);return {count:1,duration:0};}
  close(){this.db.close();}
}
class LocalMedia {
  constructor(root){this.root=path.join(root,'files');fs.mkdirSync(this.root,{recursive:true});}
  file(key){return path.join(this.root,createHash('sha256').update(key).digest('hex'));}
  async put(key,bytes){const file=this.file(key),temp=file+'.tmp';fs.writeFileSync(temp,Buffer.from(bytes));fs.renameSync(temp,file);return {key};}
  async get(key){const file=this.file(key);if(!fs.existsSync(file))return null;return {body:Readable.toWeb(fs.createReadStream(file))};}
  async delete(key){fs.rmSync(this.file(key),{force:true});}
}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.wav':'audio/wav','.ico':'image/x-icon','.woff2':'font/woff2'};
export class Miniflare {
  constructor(options){
    this.options=options;this.db=new LocalDatabase(options.d1Persist);
    Object.assign(env,options.bindings,{DB:this.db,MEDIA:new LocalMedia(options.r2Persist),ASSETS:{fetch:r=>this.asset(r)}});
    this.worker=import(pathToFileURL(path.join(options.modulesRoot,'index.js')).href).then(m=>m.default);
  }
  async getD1Database(){return this.db;}
  async asset(request){
    let name;try{name=decodeURIComponent(new URL(request.url).pathname);}catch{return new Response('Bad path',{status:400});}
    const root=path.resolve(this.options.assets.directory),file=path.resolve(root,'.'+name);
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return new Response('Not found',{status:404});
    const stat=fs.statSync(file),etag='"'+stat.size+'-'+stat.mtimeMs+'"';
    const headers={'content-type':types[path.extname(file)]||'application/octet-stream','cache-control':name.endsWith('.html')?'no-store':'public, max-age=3600','etag':etag,'x-content-type-options':'nosniff'};
    if(request.headers.get('if-none-match')===etag)return new Response(null,{status:304,headers});
    headers['content-length']=String(stat.size);
    return new Response(request.method==='HEAD'?null:Readable.toWeb(fs.createReadStream(file)),{headers});
  }
  async dispatchFetch(request,init){
    if(!(request instanceof Request))request=new Request(request,init);
    const pathname=new URL(request.url).pathname;
    if(!pathname.startsWith('/api/')&&path.extname(pathname)&&!pathname.endsWith('.rsc')){const asset=await this.asset(request);if(asset.status!==404)return asset;}
    // Serve original local image when the cloud image optimizer isn't present.
    if(pathname==='/_vinext/image'){
      const source=new URL(request.url).searchParams.get('url');
      if(!source||!source.startsWith('/')||source.startsWith('//'))return new Response('Bad image path',{status:400});
      return this.dispatchFetch(new Request(new URL(source,request.url),{headers:request.headers}));
    }
    const worker=await this.worker;
    return worker.fetch(request,env,{waitUntil:p=>Promise.resolve(p).catch(console.error),passThroughOnException(){}});
  }
  async dispose(){this.db.close();}
}
