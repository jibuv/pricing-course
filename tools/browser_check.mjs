import { spawn } from "node:child_process"; import fs from "node:fs";
// Browser check: opens the built course in real headless Chrome, waits, saves screenshots,
// evaluates a probe script in the page and prints its result plus any console errors.
// Usage: node --experimental-websocket tools/browser_check.mjs "[<file>@]<hash>" <probe.js or -> <ms> [<ms> ...]
//   e.g. node --experimental-websocket tools/browser_check.mjs "widgets" tools/probes/widgets.js 3000
// Screenshots go to tools/.check/<hash>_<ms>.png. The probe file holds one JavaScript expression.
import path from "node:path"; import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const [hashArg, probeArg, ...timeArgs] = process.argv.slice(2);
const outDir = path.join(here, ".check");
fs.mkdirSync(outDir,{recursive:true});
// "<file>@<hash>" checks dist/<file> instead of dist/index.html, so agents working side by side can each build their own file.
const [fileName, hashOnly] = hashArg.includes("@") ? hashArg.split("@") : ["index.html", hashArg];
const url = "file://"+path.join(here,"..","dist",fileName)+"#"+hashOnly;
const port = 9400 + (process.pid % 500);
const profile = fs.mkdtempSync(path.join((await import("node:os")).tmpdir(), "course-check-"));
const outPrefix = path.join(outDir, hashArg.replace(/[^a-z0-9]+/gi,"_"));
const times = timeArgs;
const probe = probeArg && probeArg !== "-" ? fs.readFileSync(probeArg,"utf8") : "location.hash";
const chrome = spawn("google-chrome", ["--headless=new","--disable-gpu","--hide-scrollbars","--window-size=1600,900","--remote-debugging-port="+port,"--user-data-dir="+profile,"about:blank"],{stdio:"ignore"});
const sleep = ms => new Promise(r=>setTimeout(r,ms));
let tabs; for (let i=0;i<40;i++){ try { tabs = await (await fetch("http://127.0.0.1:"+port+"/json")).json(); break; } catch { await sleep(250); } }
const ws = new WebSocket(tabs.find(t=>t.type==="page").webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
let id=0; const pending=new Map(); const logs=[];
ws.onmessage = e => { const m=JSON.parse(e.data); if(m.id&&pending.has(m.id)){pending.get(m.id)(m.result);pending.delete(m.id);} 
  if(m.method==="Runtime.consoleAPICalled") logs.push(m.params.type+": "+m.params.args.map(a=>a.value??a.description).join(" "));
  if(m.method==="Runtime.exceptionThrown") logs.push("EXCEPTION: "+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text)); };
const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}));});
await send("Emulation.setDeviceMetricsOverride",{width:1600,height:900,deviceScaleFactor:1,mobile:false}); await send("Runtime.enable"); await send("Page.enable"); await send("Page.navigate",{url});
let t0=Date.now();
for (const t of times.map(Number)) { await sleep(Math.max(0,t-(Date.now()-t0))); const r=await send("Page.captureScreenshot",{format:"png"}); fs.writeFileSync(`${outPrefix}_${t}.png`,Buffer.from(r.data,"base64")); }
const cap = await send("Runtime.evaluate",{expression: probe, returnByValue:true, awaitPromise:true});
console.log("probe result:", cap.result?.value ?? JSON.stringify(cap)); console.log(logs.length? logs.join("\n"):"no console messages");
ws.close(); chrome.kill(); await sleep(300); fs.rmSync(profile,{recursive:true,force:true});
