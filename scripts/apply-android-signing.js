// توقيع debug ثابت لنسخ التجربة حتى تتثبت كل نسخة فوق اللي قبلها.
// المفتاح مدمج في مستودع عام فهو للتجربة والتوزيع المباشر فقط وليس سريا.
// قبل Google Play: مفتاح release خاص في GitHub Secrets فقط.
// بصمة الشهادة SHA-256: 0C:F6:B4:0E:74:C9:97:C1:5E:A4:DC:C5:A9:D7:64:67:E3:A0:DA:14:D6:C1:D9:7C:1E:9B:50:8C:D7:43:16:6A
const fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const KEYSTORE_B64=
  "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" ;
const KEYSTORE_FILE="fitness-debug.keystore";
const STORE_PASSWORD="fitnessdebug";
const KEY_ALIAS="fitness";
const gradlePath=path.join(root,"android","app","build.gradle");
if(!fs.existsSync(gradlePath)){console.log("مجلد أندرويد مش موجود، تخطي التوقيع");process.exit(0);}
let version=1;
try{version=Number(JSON.parse(fs.readFileSync(path.join(root,"version.json"),"utf8")).version)||1;}catch(e){}
fs.writeFileSync(path.join(root,KEYSTORE_FILE),Buffer.from(KEYSTORE_B64,"base64"));
let gradle=fs.readFileSync(gradlePath,"utf8");
gradle=gradle.replace(/versionCode\s+\d+/,"versionCode "+version);
gradle=gradle.replace(/versionName\s+"[^"]*"/,'versionName "v'+version+'"');
if(!gradle.includes("fitnessSigning")){
  const signing=["    signingConfigs {","        fitnessSigning {","            storeFile file('../../"+KEYSTORE_FILE+"')","            storePassword '"+STORE_PASSWORD+"'","            keyAlias '"+KEY_ALIAS+"'","            keyPassword '"+STORE_PASSWORD+"'","            storeType 'PKCS12'","        }","    }",""].join("\n");
  gradle=gradle.replace(/android\s*\{/,"android {\n"+signing);
  if(/buildTypes\s*\{/.test(gradle)) gradle=gradle.replace(/buildTypes\s*\{/,"buildTypes {\n        debug { signingConfig signingConfigs.fitnessSigning }");
  else gradle=gradle.replace(/android\s*\{/,"android {\n    buildTypes { debug { signingConfig signingConfigs.fitnessSigning } }");
}
fs.writeFileSync(gradlePath,gradle);
console.log("توقيع أندرويد ثابت جاهز، versionCode="+version);
