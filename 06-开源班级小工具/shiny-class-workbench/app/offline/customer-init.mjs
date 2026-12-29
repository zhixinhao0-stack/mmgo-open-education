import {readFile,writeFile,mkdir,access} from 'node:fs/promises';
import {randomInt} from 'node:crypto';
import path from 'node:path';
import {createInitialConfig,writeConfigAtomic} from './config.mjs';
export async function ensureCustomer(root){
 const config=path.join(root,'data','config.json');
 try{await access(config);return;}catch{}
 const pin=String(randomInt(0,1000000)).padStart(6,'0');
 await mkdir(path.join(root,'data'),{recursive:true});
 await writeConfigAtomic(config,await createInitialConfig(pin));
 await writeFile(path.join(root,'首次使用-教师密码.txt'),'闪光班 · 本机初始教师密码：'+pin+'\r\n请保存好；进入教师设置后可以修改。\r\n每台首次启动的电脑会生成不同的密码。\r\n','utf8');
}
