const fs = require('fs');
const code = fs.readFileSync('./utils/youtubeUtils.ts', 'utf8');
const transpile = require('typescript').transpileModule(code, { compilerOptions: { module: 1 } }).outputText;
eval(transpile);

console.log("TEST 1: ", extractYouTubeData("https://www.youtube.com/playlist?list=PL739"));
console.log("TEST 2: ", extractYouTubeData("https://www.youtube.com/watch?v=123&list=456"));
console.log("TEST 3: ", extractYouTubeData("youtube.com/playlist?list=PLabc"));
