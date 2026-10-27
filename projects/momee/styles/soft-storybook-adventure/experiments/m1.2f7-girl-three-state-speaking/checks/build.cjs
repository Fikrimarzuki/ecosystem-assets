const path = require('node:path');
const {createRequire} = require('node:module');
const {execFileSync} = require('node:child_process');
const base = path.resolve(__dirname,'..');
const web = createRequire(path.resolve(base,'../../../../../../../app-momee/apps/web/package.json'));
const fromVitest = createRequire(web.resolve('vitest/package.json'));
const fromVite = createRequire(fromVitest.resolve('vite/package.json'));
execFileSync(process.execPath,[web.resolve('typescript/bin/tsc'),'-p',base],{stdio:'inherit'});
(async()=>{
  const {rolldown}=await import(fromVite.resolve('rolldown'));
  const bundle=await rolldown({input:path.join(base,'src/browser.ts')});
  try{await bundle.write({file:path.join(base,'preview.bundle.js'),format:'iife',name:'FamilyFace'});}
  finally{await bundle.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
