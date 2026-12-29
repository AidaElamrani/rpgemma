const game = document.querySelector('[aria-current]').getAttribute('href') === 'game.html';
const ctx = id => document.getElementById(id).getContext('2d');
const w = ctx('wizard');
const palette = {y:'#ffde54',p:'#ff39af',v:'#8644dc',d:'#45217c',m:'#e2baff',a:'#fff3ae',b:'#090317'};
const sprite = [
'             yyyy',
'           yyayyy',
'          yayy  yy       p',
'         yayyy          pap',
'        yayyyyy        payyp',
'       yayyyyyyy        pyp',
'       yyyyyyyyyy        m',
'      yyyyyyyyyyyy      yyy',
'     pppppppppppppp      y',
'   yyyyyaaaaaaaaaayyy    y',
'  yayyyyyyyyyyyyyyyyyy   y',
'    ddbbbbbbbbbbbbdd     y',
'     dbbyybbbbyybbd      y',
'     dmbbbbbbbbbbmdd     y',
'    vvmmaammmmaammvvv   mym',
'   vvdmmmaaaaaammmdvvvmmmy',
'  vvdvvmmmaaaammmvvdvvvm y',
'  vvdvvvmmmaammmvvvddd   y',
' vvdvvvvvmmammmvvvvdd    y',
' mmdvvvvvvmmmmvvvvvdd    y',
'  ddvvvyvvvmmvvvyvvvdd   y',
'  dvvvyayvvvvvvyayvvvd   y',
' dvvvvvyvvvvvvvvyvvvvdd  y',
' dddddddddddddddddddddd  y'];
// Alternate rows for the floppy end of the hat.
const hatTips = {
  lifted: ['               yy','             yyyy','           yyay','          yayy','         yayyy'],
  dipped: ['','           yyayy','          yayyyyy','         yayyy  yy']
};

function drawWizard({eyes=0, up=false, blink=false, hat, spark=0}={}) {
  w.clearRect(0,0,32,32);
  function paint(row,x,y) {
    for (const ch of row) {
      if (palette[ch]) {
        w.fillStyle=palette[ch];
        w.fillRect(x,y,1,1);
      }
      x++;
    }
  }
  sprite.forEach((row,i)=>paint(row,1,i+4));
  if (up) {
    // Lift the brim a pixel to leave a dark outline above the eyes.
    w.clearRect(3,11,20,4);
    for (let i=8;i<=11;i++) paint(sprite[i].slice(0,22),1,i+3);
  }
  if (hat) {
    w.clearRect(10,4,10,4);
    hatTips[hat].forEach((row,i)=>paint(row,1,i+(hat==='lifted'?3:4)));
  }
  for (const x of [9,15]) {
    paint('bb',x,16);
    if (!blink) paint(up?'aa':'yy',x+eyes,up?15:16);
  }
  if (spark) {
    paint('aaa',25,8);
    paint('a',26,9);
    // A pinprick leaves the crystal, opens into a star, then fades.
    const y=7-spark;
    if (spark===3 || spark===4) {
      paint('p',28,y-1);
      paint('mam',27,y);
      paint('p',28,y+1);
    } else {
      paint(spark===5?'m':'a',28,y);
    }
    if (spark>=3) paint('y',23,9-spark);
    if (spark===4) paint('m',30,7);
  }
}

// Each frame holds its pose for the given number of milliseconds.
const watchStaff={eyes:1,up:true};
const gestures=[
  [[140,{blink:true}]],
  [[460,{eyes:-1}],[130,{blink:true}],[550,{eyes:1}]],
  [[160,{hat:'dipped'}],[130,{up:true,hat:'lifted'}],
   [160,{up:true,hat:'dipped'}],[500,{up:true}]],
  [[320,watchStaff], ...[1,2,3,4,5].map(spark=>[120,{...watchStaff,spark}]),
   [320,watchStaff],[120,{blink:true}]]
];

const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let wizardTimer, previousGesture;
function playGesture() {
  const choices=gestures.filter(g=>g!==previousGesture);
  previousGesture=choices[Math.floor(Math.random()*choices.length)];
  let index=0;
  function nextFrame() {
    if (index===previousGesture.length) {
      restWizard();
      return;
    }
    const [duration,pose]=previousGesture[index++];
    drawWizard(pose);
    wizardTimer=setTimeout(nextFrame,duration);
  }
  nextFrame();
}

function restWizard() {
  clearTimeout(wizardTimer);
  drawWizard();
  if (document.hidden || reducedMotion.matches) return;
  const delay=previousGesture ? 6000+Math.random()*10000 : 2200+Math.random()*2500;
  wizardTimer=setTimeout(playGesture,delay);
}
document.addEventListener('visibilitychange',restWizard);
reducedMotion.addEventListener('change',restWizard);
restWizard();

if (document.getElementById("scene")) {
// Each row is a bitmap, from the leftmost high bit to the rightmost low bit.
const glyphs = {
 R:[7,126,127,99,99,126,124,110,103,99],
 P:[7,126,127,99,99,127,126,96,96,96],
 G:[7,62,127,99,96,111,103,99,127,62],
 e:[7,0,0,62,127,99,127,96,127,62],
 m:[9,0,0,494,511,443,443,443,443,443],
 a:[7,0,0,62,127,3,63,99,127,59]
};
const logo=ctx('logo');
function letters(dx,dy,paint,border=0){
  let x=25;
  for(const letter of 'RPGemma'){
    const [bits,...rows]=glyphs[letter];
    rows.forEach((row,i)=>{
      logo.fillStyle=typeof paint==='string'?paint:paint[i];
      for(let j=0;j<bits;j++)if(row & 1<<(bits-1-j))
        logo.fillRect(x+dx+j*10-border,10+dy+i*11-border,10+2*border,11+2*border);
    });
    x+=(bits+1)*10;
  }
}
letters(6,16,'#090321',6);
letters(0,0,'#090321',6);
for(let i=14;i>0;i--)letters(Math.floor(i/2),i,i>8?'#801664':'#fc219e',2);
letters(0,0,'#460c4d',2);
letters(0,0,['#fffde0','#fff596','#ffe85c','#ffda32','#ffcc1b','#ffac18','#ff9031','#ff704c','#ff5877']);
logo.globalCompositeOperation='source-atop';
logo.fillStyle='#28003b24';
for(let y=10;y<110;y+=4)logo.fillRect(0,y,640,1);

const c=ctx('scene');
function draw(){
  const {clientWidth:width,clientHeight:height}=c.canvas;
  const H=360,W=Math.round(width*H/height),X=Math.floor(W/2);
  c.canvas.width=W*2;c.canvas.height=H*2;c.scale(2,2);
  let seed=897;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  function box(x,y,a,b,color){
    c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),a,b);
  }
  for(let i=0;i<W*.68;i++){
    const x=rand()*W,y=rand()*275;
    const color=['#fbd6ff','#bc77fe','#ff73ce','#ffde72'][i%4];
    box(x,y,1,1,color);
    if(i%13===0){
      box(x-2,y,5,1,color);box(x,y-3,1,7,color);
      box(x-1,y-1,3,3,color+'66');
    }
  }
  // Striped sunset
  const radius=Math.min(67,X*.76);
  for(let i=-radius|0;i<=radius;i++){
    if(i>0 && i%10<1+i/16)continue;
    let r=Math.round(Math.sqrt(radius*radius-i*i));
    box(X-r,241+i,2*r,1,`hsl(${402-(i+radius)*.63} 100% 68%)`);
  }
  const ink='#10072a';
  function ridge(base,amplitude,color,edge){
    let h=0;
    for(let x=0;x<W;x++){
      h=h*.93+rand()*3-1.5;
      const y=base+h+amplitude*(.45*Math.sin(x*.056)+.24*Math.cos(x*.12)+.31*Math.sin(x*.022))-Math.abs(x-X)/X*20;
      box(x,y,1,310-Math.floor(y),color);
      if(rand()<.74)box(x,y,1,1+Math.floor(rand()*3),edge);
    }
  }
  ridge(275,28,'#65218b','#b349b4');
  ridge(288,20,'#36115e','#822780');
  // Typeset the central emblem on a fixed character grid.
  function ascii(lines,y,scale){
    const cols=Math.max(...lines.map(s=>s.length));
    c.save();c.translate(X,y);c.scale(scale,scale);
    c.font='bold 9px monospace';c.textBaseline='top';
    lines.forEach((row,i)=>{
      const x=-cols*2.7;
      const start=row.search(/\S/);
      if(start<0)return;
      const fill=(a,b)=>box(x+a*5.4,i*8,Math.ceil((b-a)*5.4),9,ink);
      if(game && i===4){fill(4,5);fill(10,11);fill(16,17)}
      else if(!game && i>=5 && i<=7){
        const n=i-5; fill(6-n,7+n);fill(11-2*(n===2),16+2*(n===2));fill(20-n,21+n);
      } else fill(start,row.trimEnd().length);
      [...row].forEach((ch,j)=>{
        c.fillStyle='*o'.includes(ch)?'#ffe971':'~>'.includes(ch)?'#ff42b2':'#ebc0ff';
        c.fillText(ch,x+j*5.4,i*8);
      });
    });
    c.restore();
  }
  const castle=[
'             |~~>',
'             |',
'             ^',
'            / \\',
'           /___\\',
'      |    | o |    |',
'      ^    |   |    ^',
'     / \\  _|_ _|_  / \\',
'    /___\\|_|_|_|_|/___\\',
'    | o |  o   o  | o |',
'    |   |  ___    |   |',
'   _|_ _|_/   \\_ _|_ _|_',
'   |_|_|_|  ^  |_|_|_|_|',
'   |  o  | / \\ |  o  |',
'   |_____|/___\\|_____|   '];
  const sword=[
'         <*>',
'          |',
'         [=]',
'         [=]',
'    \\     |     /',
'     \\===<*>===/',
'        | | |',
'        | | |',
'        | | |',
'        | | |',
'        | | |',
'        | | |',
'        | | |',
'         \\|/',
'          V          '];
  const scale=Math.min(1,W/140);
  ascii(game?sword:castle,282-120*scale,scale);
  for(let x=0;x<W;x++){
    let d=Math.abs(x-X);
    const y=278+Math.max(0,d-Math.min(59*scale,X*.38))*.48+rand()*4;
    if(y<310)box(x,y,1,310-Math.floor(y),ink);
  }
  box(0,310,W,50,'#2b1050');
  for(let i=0;i<W*1.6;i++){
    let x=rand()*W,y=310+rand()*50;
    box(x,y,1+Math.floor(rand()*12),1,Math.abs(x-X)<rand()*90?['#ff64b7','#ffab73','#a738a1'][i%3]:'#571c75');
  }
  for(const side of [-1,1]){
    for(let i=0;i<42;i++){
      const d=rand()*.78, x=X+side*X*(1-d),base=360-48*d;
      const h=(1-d)*(45+rand()*93);
      box(x-2,base-h,4,Math.ceil(h)+1,ink);
      for(let j=1;j<h*.9;j++){
        const r=Math.floor((j%(.19*h)*.34+j*.12)*(.6+rand()*.5));
        box(x-r,base-h+j,2*r+1,1,ink);
      }
    }
    for(let x=0;x<X;x++){
      const y=310+65*x/X+rand()*4;
      if(y<360)box(side===1?W-1-x:x,y,1,60,ink);
    }
  }
}
new ResizeObserver(draw).observe(c.canvas);

}
