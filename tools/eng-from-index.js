// index.html からルールエンジン部分を取り出して読み込む（検証用）
const fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const src=js.slice(js.indexOf('function createEngine'),js.indexOf('const snap='));
module.exports=new Function(src+'\nreturn createEngine;')();
