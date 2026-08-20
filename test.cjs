const fs = require('fs');
const ts = require('typescript');
const code = fs.readFileSync('./utils/youtubeUtils.ts', 'utf8');
const transpile = ts.transpileModule(code, { compilerOptions: { module: 1 } }).outputText;
const exports = {};
eval(transpile);

console.log("TEST 1: ", exports.extractYouTubeData("https://www.youtube.com/playlist?list=PL739"));
console.log("TEST 2: ", exports.extractYouTubeData("https://www.youtube.com/watch?v=123&list=456"));
console.log("TEST 3: ", exports.extractYouTubeData("youtube.com/playlist?list=PLabc"));
