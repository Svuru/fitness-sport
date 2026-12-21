const fs=require("fs"),path=require("path");
const root=path.join(__dirname,".."),www=path.join(root,"www");
fs.rmSync(www,{recursive:true,force:true});
fs.mkdirSync(path.join(www,"icons"),{recursive:true});
fs.mkdirSync(path.join(www,"images","exercises"),{recursive:true});
for(const f of ["index.html","styles.css","app.js","config.js","manifest.webmanifest","sw.js","version.json","bg.svg","privacy.html","anim-video.js"]) fs.copyFileSync(path.join(root,f),path.join(www,f));
for(const f of fs.readdirSync(path.join(root,"icons"))) fs.copyFileSync(path.join(root,"icons",f),path.join(www,"icons",f));
console.log("www جاهز");

if(fs.existsSync(path.join(root,"images","exercises"))) for(const f of fs.readdirSync(path.join(root,"images","exercises"))) fs.copyFileSync(path.join(root,"images","exercises",f),path.join(www,"images","exercises",f));
