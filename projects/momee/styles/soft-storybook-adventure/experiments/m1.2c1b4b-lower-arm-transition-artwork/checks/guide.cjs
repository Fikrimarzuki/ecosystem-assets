const path=require('node:path');
const {sampleArm,PNG,sharp}=require('../../m1.2c1b3-complete-greeting-motion/checks/build.cjs');
const {crop}=require('../../m1.2c1b0-static-greeting-pose/evidence/plates.cjs');
process.chdir(path.resolve(__dirname,'..'));
(async()=>{for(const [i,f] of ['release-guide','intermediate-guide'].entries()){
 const im=crop(sampleArm(0,.5,i),572,490,512,512);
 await sharp(PNG.sync.write(im)).resize(1024,1024).png().toFile('evidence/'+f+'.png');
}})().catch(e=>{console.error(e);process.exitCode=1;});
