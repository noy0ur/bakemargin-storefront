// Run from the repository root: node tests/margin-regression.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const nodes = {};
for(const id of ['cost','price','target']){
 const field=html.match(new RegExp('<input[^>]*id="'+id+'"[^>]*value="([^"]*)"'))[1];
 nodes[id]={value:field,get valueAsNumber(){return this.value===''?NaN:Number(this.value);},addEventListener(type,handler){assert.equal(type,'input');this.oninput=handler;}};
}
nodes.result={};
nodes['target-result']={};
vm.runInNewContext(script,{document:{getElementById:id=>nodes[id]}});
function check(cost,price,target,expected,actualMargin){
 nodes.cost.value=cost; nodes.price.value=price; nodes.target.value=target;
 nodes.cost.oninput();
 assert.equal(nodes['target-result'].textContent,expected,`cost ${cost}, margin ${target}`);
 if(actualMargin!==undefined)assert.equal(nodes.result.textContent,actualMargin);
}
assert.equal(nodes['target-result'].textContent,'₹539 minimum price');
check('101.79','200','43.45','₹180 minimum price');
check('0.92','1','99.9','₹920 minimum price');
check('350','600','35','₹539 minimum price','₹250.00 profit · 41.7% margin');
check('450','600','50','₹900 minimum price','₹150.00 profit · 25.0% margin');
check('10.01','20','0','₹11 minimum price');
check('0.92','1','99.900','₹920 minimum price');
check('0','1','20','Enter a positive total cost.');
check('-1','1','20','Enter a positive total cost.');
check('','1','20','Enter a positive total cost.');
check('100','0','100','Enter a margin from 0 to less than 100%.','Enter valid cost and positive price.');
check('100','200','-0.01','Enter a margin from 0 to less than 100%.');
check('100','200','','Enter a margin from 0 to less than 100%.');
check('100.001','200','30','Enter decimal cost and margin with up to two decimal places.');
check('100','200','30.001','Enter decimal cost and margin with up to two decimal places.');
check('1e2','200','30','Enter decimal cost and margin with up to two decimal places.');
check('9007199254740991','9007199254740991','50','Values are too large. Enter a smaller cost or target margin.');
console.log('Margin regression: 17 checks passed');
