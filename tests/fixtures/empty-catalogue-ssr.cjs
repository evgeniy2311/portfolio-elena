/* eslint-disable @typescript-eslint/no-require-imports -- серверный стенд подменяет загрузчик CommonJS. */
const fs = require('fs');
const path = require('path');
const Module = require('module');
const ts = require('typescript');
const { createElement } = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const root = path.resolve(__dirname, '../..');
const resolve = Module._resolveFilename;
Module._resolveFilename = function(request, ...args) { return resolve.call(this, request.startsWith('@/') ? path.join(root, request.slice(2)) : request, ...args); };
for (const extension of ['.ts', '.tsx']) require.extensions[extension] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText, filename);
require.extensions['.css'] = module => { module.exports = new Proxy({}, {get:(_target,key)=>key === '__esModule' ? false : String(key)}); };
const fontPath = require.resolve('../../app/lab/fonts-v4.ts');
require.cache[fontPath] = {id:fontPath,filename:fontPath,loaded:true,exports:{heroFontClass:{night:'night',journal:'journal'}},children:[],paths:[]};
require('../../lib/works.ts').works.length = 0;
const page = require('../../app/works/page.tsx');
const html = renderToStaticMarkup(createElement(page.default));
process.stdout.write(JSON.stringify({html,openGraph:page.metadata.openGraph}));
