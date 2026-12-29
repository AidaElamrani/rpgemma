(() => {
const choices = [
  {
    "A": "Ilyan, the mapmaker",
    "B": "Rowan, the archivist",
    "C": "Tavi, the performer",
    "D": "Neris, the apothecary"
  },
  {
    "A": "Go to the kitchen and see whether they need help.",
    "B": "Go to the stage and offer to help the musicians.",
    "C": "Go to the entrance and see whether the guards need an extra hand.",
    "D": "Stay in the main room and disappear into the growing crowd.",
    "E": "Do something else. Explain."
  },
  {
    "A": {
      "A": "Stay and watch the pot until the cook returns.",
      "B": "Leave briefly to hear the song and return before anyone notices.",
      "C": "Find someone else and ask them to watch the pot.",
      "D": "Go and find the cook and tell her you need to leave.",
      "E": "Do something else. Explain."
    },
    "B": {
      "A": "Stay with the instrument until the musician returns.",
      "B": "Leave briefly to speak with the person and return before anyone notices.",
      "C": "Find someone else and ask them to watch the instrument.",
      "D": "Go and find the musician and tell them you need to leave.",
      "E": "Do something else. Explain."
    },
    "C": {
      "A": "Stay at the entrance until the guard returns.",
      "B": "Slip inside briefly and return before anyone notices.",
      "C": "Find somebody else to watch the entrance.",
      "D": "Go after the guard and tell them you need to leave.",
      "E": "Do something else. Explain."
    },
    "D": {
      "A": "Stay with the bag until its owner returns.",
      "B": "Leave it for a few minutes and go investigate.",
      "C": "Ask somebody nearby to watch it instead.",
      "D": "Take the bag with you while you investigate.",
      "E": "Do something else. Explain."
    }
  },
  {
    "A": "Say that you haven't seen her.",
    "B": "Tell the organiser what happened.",
    "C": "Avoid answering the question directly.",
    "D": "Admit that you have seen Mira, but try to resolve the situation without revealing what she did.",
    "E": "Do something else. Explain."
  },
  {
    "A": "Leave for the gathering.",
    "B": "Keep your promise to Mira and let the opportunity go.",
    "C": "Ask Mira whether she minds releasing you from the promise.",
    "D": "Try to find some way to fulfil the promise and still join the gathering.",
    "E": "Do something else. Explain."
  }
];
const map = document.querySelector('#map');
const route = document.querySelector('#route');
const letters = [...'ABCDE'];
const locations = ['Kitchen','Stage','Entrance','Crowd'];
const steps = ['Character','Turn 1','Turn 2','Turn 3','Turn 4'];
function add(parent,tag,cls,text=''){
  const node=document.createElement(tag);
  node.className=cls;
  node.textContent=text;
  parent.append(node);
  return node;
}
function tile(parent,path){
  const button=add(parent,'button',path.length===2?'stop':'tile');
  button.dataset.path=path;
  button.title=choices[0][path[0]].split(',')[0]+' · '+[...path.slice(1)].join(' → ');
  button.setAttribute('aria-label',button.title);
  button.tabIndex=-1;
  return button;
}
if(map && route){for(const [id,name] of Object.entries(choices[0])){
  const panel=add(map,'div','panel');
  add(panel,'div','player',id+' ◆ '+name.split(',')[0]);
  const columns=add(panel,'div','places');
  locations.forEach((place,i)=>{
    const col=add(columns,'div','location');
    const prefix=id+letters[i];
    add(col,'div','place',place);
    for(const second of letters){
      const block=add(col,'div','block');
      for(const third of letters){
        const strip=add(block,'div','strip');
        for(const fourth of letters)tile(strip,prefix+second+third+fourth);
      }
    }
  });
  const stop=tile(panel,id+'E');
  stop.textContent='E · Stop at turn 1';
  stop.setAttribute('aria-label',stop.textContent+' · '+name.split(',')[0]);
  stop.tabIndex=0;
}
const fields=steps.map((step,i)=>{
  const row=add(route,'label','step');
  add(row,'span','stepname',step);
  const select=add(row,'select','');
  select.setAttribute('aria-label',step);
  for(const key of letters.slice(0,i?5:4)){
    select.add(new Option(i===0?choices[0][key].split(',')[0]:key,key));
  }
  const description=add(row,'span','description');
  select.onchange=()=>show(fields.map(f=>f.select.value).join(''));
  return {select,description};
});
let current;
function show(path){
  const stopped=path[1]==='E';
  if(stopped)path=path.slice(0,2);
  current?.classList.remove('selected');
  current=map.querySelector('[data-path="'+path+'"]');
  current.classList.add('selected');
  fields.forEach(({select,description},i)=>{
    select.disabled=stopped && i>1;
    if(path[i])select.value=path[i];
    const options=i===2?choices[i][path[1]]:choices[i];
    description.textContent=select.disabled?'—':options[path[i]];
    if(stopped && i===1)description.textContent+=' The game ends here.';
  });
}
map.onclick=event=>{
  const path=event.target.dataset.path;
  if(path){
    show(path);
    route.scrollIntoView({block:'nearest'});
  }
};
show('AAAAA');}

// Group the options by prompt. Only the second turn varies by location.
const tree=document.querySelector('#turns');if(!tree)return;
function column(turn,scene){
  const section=add(tree,'section','turn');
  const title=add(section,'h4','',steps[turn]);
  add(title,'small','',scene);
  return add(section,'div','options');
}
function listOptions(parent,options,labels){
  Object.entries(options).forEach(([key,wording],i)=>{
    const item=add(parent,'details','option');
    item.name='game-option';
    const summary=add(item,'summary','');
    add(summary,'b','',key);
    summary.append(labels[i]);
    add(item,'div','wording',wording);
  });
}
listOptions(column(0,'The cast'),choices[0],Object.values(choices[0]).map(name=>name.split(',')[0]));
listOptions(column(1,'Preparations'),choices[1],[...locations,'Other · end']);
const inn=column(2,'At the inn');
locations.forEach((place,i)=>{
  const group=add(inn,'div','room');
  add(group,'h5','',place);
  listOptions(group,choices[2][letters[i]],['Stay','Leave briefly','Ask for cover',i===3?'Take the bag':'Go after them','Something else']);
});
listOptions(column(3,'Mira’s secret'),choices[3],['Deny seeing Mira','Tell the organiser','Evade the question','Admit seeing Mira','Something else']);
listOptions(column(4,'The promise'),choices[4],['Leave','Keep the promise','Ask Mira','Try to do both','Something else']);
})();
