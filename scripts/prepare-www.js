const fs=require("fs"),path=require("path");
const root=path.join(__dirname,".."),www=path.join(root,"www");
fs.rmSync(www,{recursive:true,force:true});
fs.mkdirSync(www,{recursive:true});
for(const f of ["index.html","styles.css","app.js","config.js","manifest.webmanifest","sw.js","version.json","bg.svg","privacy.html","atlas.js","atlas-data.js"]) fs.copyFileSync(path.join(root,f),path.join(www,f));
for(const d of ["icons","images"]) if(fs.existsSync(path.join(root,d))) fs.cpSync(path.join(root,d),path.join(www,d),{recursive:true});
for(const sub of ["media","media/pair"]){fs.mkdirSync(path.join(www,sub),{recursive:true});for(const f of fs.readdirSync(path.join(root,sub))) if(f.endsWith(".b64")) fs.copyFileSync(path.join(root,sub,f),path.join(www,sub,f));}
console.log("www جاهز");
