/* Blokken-editor (Blockly): blokdefinities, boom -> blokken en blokken -> tekstcommando's.
   Is null als Blockly niet geladen kon worden. */
const Blocks=(()=>{
if(!window.Blockly)return null;
const C={start:25,fly:210,turn:170,flip:290,wait:55,loop:120};
 Blockly.defineBlocksWithJsonArray([
  {type:'tello_start',message0:'▶ bij start',nextStatement:null,colour:C.start,hat:'cap'},
  {type:'tello_takeoff',message0:'opstijgen',previousStatement:null,nextStatement:null,colour:C.fly},
  {type:'tello_land',message0:'landen',previousStatement:null,nextStatement:null,colour:C.fly},
  {type:'tello_move',message0:'vlieg %1 %2 cm',args0:[{type:'field_dropdown',name:'DIR',options:[['vooruit','forward'],['achteruit','back'],['naar links','left'],['naar rechts','right'],['omhoog','up'],['omlaag','down']]},{type:'field_number',name:'CM',value:100,min:20,max:500,precision:1}],previousStatement:null,nextStatement:null,colour:C.fly},
  {type:'tello_turn',message0:'draai %1 %2 graden',args0:[{type:'field_dropdown',name:'DIR',options:[['rechtsom ↻','cw'],['linksom ↺','ccw']]},{type:'field_number',name:'DEG',value:90,min:1,max:360,precision:1}],previousStatement:null,nextStatement:null,colour:C.turn},
  {type:'tello_flip',message0:'flip %1',args0:[{type:'field_dropdown',name:'DIR',options:[['vooruit','f'],['achteruit','b'],['naar links','l'],['naar rechts','r']]}],previousStatement:null,nextStatement:null,colour:C.flip},
  {type:'tello_wait',message0:'wacht %1 seconden',args0:[{type:'field_number',name:'S',value:1,min:0.1,max:30,precision:0.1}],previousStatement:null,nextStatement:null,colour:C.wait},
  {type:'tello_repeat',message0:'herhaal %1 keer',args0:[{type:'field_number',name:'N',value:4,min:1,max:20,precision:1}],message1:'%1',args1:[{type:'input_statement',name:'DO'}],previousStatement:null,nextStatement:null,colour:C.loop}]);
 const theme=Blockly.Theme.defineTheme('tello',{base:Blockly.Themes.Classic,componentStyles:{workspaceBackgroundColour:'#f3f6fb',flyoutBackgroundColour:'#e3e9f4',flyoutOpacity:1,scrollbarColour:'#b8c3d8'}});
 const ws=Blockly.inject('blk',{renderer:'zelos',theme,trashcan:false,sounds:false,zoom:{controls:false,wheel:false,startScale:0.72},move:{scrollbars:true,drag:true,wheel:true},
  toolbox:{kind:'flyoutToolbox',contents:['tello_start','tello_takeoff','tello_move','tello_turn','tello_flip','tello_wait','tello_repeat','tello_land'].map(t=>({kind:'block',type:t}))}});
let lines={};
function nb(t){const b=ws.newBlock(t);b.initSvg();b.render();return b;}
function chain(conn,nodes){
 for(const n of nodes){let b;
  if(n.op==='takeoff'||n.op==='land')b=nb('tello_'+n.op);
  else if(['forward','back','left','right','up','down'].includes(n.op)){b=nb('tello_move');b.setFieldValue(n.op,'DIR');b.setFieldValue(n.arg,'CM');}
  else if(n.op==='cw'||n.op==='ccw'){b=nb('tello_turn');b.setFieldValue(n.op,'DIR');b.setFieldValue(n.arg,'DEG');}
  else if(n.op==='flip'){b=nb('tello_flip');b.setFieldValue(n.arg,'DIR');}
  else if(n.op==='wait'){b=nb('tello_wait');b.setFieldValue(n.arg,'S');}
  else if(n.op==='repeat'){b=nb('tello_repeat');b.setFieldValue(n.arg,'N');}
  conn.connect(b.previousConnection);
  if(n.op==='repeat')chain(b.getInput('DO').connection,n.body);
  conn=b.nextConnection;}}
function build(tree){ws.clear();const st=nb('tello_start');st.moveBy(30,30);chain(st.nextConnection,tree);home();}
/* Scrolt zo dat het programma linksboven in beeld staat, naast de blokkenlijst.
   Alleen zinvol als de editor zichtbaar is (verborgen heeft het werkvlak geen maten). */
function home(){const bb=ws.getBlocksBoundingBox();ws.scroll(20-bb.left*ws.scale,16-bb.top*ws.scale);}
function toText(){
 lines={};
 const st=ws.getTopBlocks(false).find(b=>b.type==='tello_start');if(!st)return'';
 const L=[];
 (function walk(b,ind){for(;b;b=b.getNextBlock()){
  const f=k=>b.getFieldValue(k);let s=null;
  switch(b.type){
   case'tello_takeoff':s='takeoff';break;case'tello_land':s='land';break;
   case'tello_move':s=`${f('DIR')} ${f('CM')}`;break;case'tello_turn':s=`${f('DIR')} ${f('DEG')}`;break;
   case'tello_flip':s=`flip ${f('DIR')}`;break;case'tello_wait':s=`wait ${f('S')}`;break;
   case'tello_repeat':L.push(`${ind}repeat ${f('N')}`);lines[L.length]=b.id;walk(b.getInputTargetBlock('DO'),ind+'  ');L.push(ind+'end');continue;}
  if(s){L.push(ind+s);lines[L.length]=b.id;}}})(st.getNextBlock(),'');
 return L.join('\n');}
/* Licht het blok op dat bij regel `line` van toText() hoort; null wist de markering. */
const highlight=line=>ws.highlightBlock(line==null?null:lines[line]||null);
const resize=()=>Blockly.svgResize(ws);
return{build,toText,highlight,resize,home};
})();
