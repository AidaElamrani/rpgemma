(() => {
  const dialog=document.querySelector('dialog');
  const get=id=>document.getElementById(id);
  const select=get('seed');
  const names=openingReplays.names;
  const titles=['Character choice','Preparations','The duty','Mira’s secret','The promise'];
  let games,turn;
  function show(){
    dialog.dataset.turn=String(turn);
    const game=games[select.selectedIndex][1];
    get('prev').disabled=select.selectedIndex===0;
    get('next').disabled=select.selectedIndex===games.length-1;
    for(const button of get('moves').children)button.setAttribute('aria-pressed',String(Number(button.value)===turn));
    get('action').textContent=titles[turn]+' · '+(turn===0?'B · Rowan':game.path[turn-1]);
    const reply=game.replies.at(turn-5);
    get('continuation').hidden=!reply.includes('\nPrompt:');
    get('reply').textContent=reply;
    dialog.scrollTop=0;
  }
  for(const button of document.querySelectorAll('td button')){
    button.onclick=()=>{
      const {group,code}=button.dataset;
      const branch={crowd:'D',stage:'B'}[group];
      const arm=branch?'chosen':group;
      dialog.dataset.group=arm;
      turn=Number(button.dataset.turn);
      games=Object.entries(adoptionGames[arm]).filter(([,game])=>
        (!branch||game.path[0]===branch) && (turn===2?game.path.slice(0,2):game.path[turn-1])===code);
      get('reader-title').textContent=names[arm]+' · '+button.closest('tr').querySelector('th').textContent;
      select.replaceChildren(...games.map(([seed],i)=>new Option((i+1)+' / '+games.length+' · Seed '+seed,seed)));
      get('moves').replaceChildren();
      for(let i=arm==='chosen'?0:1;i<=4;i++){
        const step=document.createElement('button');
        step.value=i;
        step.textContent=i?'Turn '+i:'Choice';
        step.onclick=()=>{turn=i;show()};
        get('moves').append(step);
      }
      show();
      dialog.showModal();
    };
  }
  select.onchange=show;
  get('prev').onclick=()=>{select.selectedIndex--;show()};
  get('next').onclick=()=>{select.selectedIndex++;show()};
})();

(() => {
  const {arms,names,scores,cosine,reduced}=openingReplays;
  const get=id=>document.getElementById(id);
  if (!get('layers')) return; const reference=get('reference'), depth=get('depth');
  const letters='ABCDE';
  const actions=['Kitchen','Stage','Guards','Crowd','Other'];
  const ranks=scores.map(layer=>layer.map(row=>row.map((_,i)=>i).sort((a,b)=>row[b]-row[a])));
  const colors=['#68e5d1','#ff85cf','#ffd64f','#b7a3ff','#e7e1ee'];
  const strips=arms.map((arm,i)=>{
    reference.add(new Option(names[arm],arm));
    const row=document.createElement('div');
    row.className='layer-row';
    const name=document.createElement('span');
    name.textContent=names[arm];
    const strip=document.createElement('div');
    strip.className='strip48';
    strip.setAttribute('aria-hidden','true');
    ranks.forEach((layer,b)=>{
      const best=layer[i][0];
      const cell=document.createElement('span');
      cell.style.backgroundColor=colors[best];
      cell.textContent=letters[best];
      cell.title=names[arm]+' · Block '+(b+1)+' · '+actions[best];
      strip.append(cell);
    });
    row.append(name,strip);
    get('layers').append(row);
    return strip;
  });
  reference.value='chosen';
  const omit=get('omit');
  const actionDepth=get('action-depth');
  let matrix, floor, ref;
  const summary=document.querySelector('#activations .comparison-result');
  const table=document.createElement('table');
  const caption=table.createCaption();
  table.setAttribute('aria-describedby','similarity-scale');
  const heading=table.createTHead().insertRow();
  for(const name of ['Game','Cosine similarity','First','Second','Lead (logits)']){
    const th=document.createElement('th');
    th.scope='col';
    th.textContent=name;
    heading.append(th);
  }
  const body=table.createTBody();
  get('readout').replaceChildren(table);

  // The trace, dot and number use the same saved matrix, one entry per block.
  // The vertical scale stays fixed across all reference changes in each mode.
  const rows=arms.map((arm,i)=>{
    const row=body.insertRow();
    const label=document.createElement('th');
    label.scope='row';
    label.textContent=names[arm];
    row.append(label);
    const cell=row.insertCell();
    cell.className='cosine-cell';
    cell.innerHTML='<div class="pair-score"><span class="trace" aria-hidden="true">'+
      '<svg viewBox="0 0 470 100" preserveAspectRatio="none" focusable="false">'+
      '<polyline vector-effect="non-scaling-stroke"/></svg><i></i></span>'+
      '<span class="cosine-value"></span></div>';
    const values=['First','Second','Lead (logits)'].map(title=>{
      const output=row.insertCell();
      output.dataset.label=title;
      return output;
    });
    return {row,trace:cell.querySelector('.trace'),line:cell.querySelector('polyline'),
            number:cell.querySelector('.cosine-value'),values};
  });

  function drawTraces(){
    get('floor').textContent=floor.toFixed(2);
    rows.forEach(({line,row},i)=>{
      const points=matrix.map((layer,j)=>{
        const y=100*(1-layer[i][ref])/(1-floor);
        return (10*j)+','+y.toFixed(4);
      });
      line.setAttribute('points',points.join(' '));
      row.classList.toggle('is-reference',i===ref);
      strips[i].parentElement.classList.toggle('is-reference',i===ref);
    });
  }

  function update(){
    const b=Number(depth.value)-1;
    const current=matrix[b].map(row=>row[ref].toFixed(6));
    // Report all ties at the precision shown in the table.
    const max=Math.max(...current.filter((_,i)=>i!==ref)).toFixed(6);
    const nearest=arms.filter((_,i)=>i!==ref && current[i]===max).map(arm=>names[arm]);
    const referenceName=names[reference.value];
    get('block').value=b+1;
    actionDepth.value=b+1;
    get('action-block').value=b+1;
    caption.textContent='Block '+(b+1)+' · Similarity to '+referenceName+
      (omit.checked?' without coordinate 2339':'');
    const lead=document.createElement('span');
    lead.textContent='Closest to '+referenceName+' at block '+(b+1)+
      (nearest.length>1?' (tie at six decimals)':'');
    const matches=document.createElement('strong');
    matches.textContent=nearest.join(', ');
    const score=document.createElement('b');
    score.textContent=max;
    summary.replaceChildren(lead,' ',matches,' ',score);
    rows.forEach(({row,trace,number,values},i)=>{
      row.classList.toggle('is-closest',i!==ref && current[i]===max);
      trace.style.setProperty('--x',100*b/(matrix.length-1)+'%');
      trace.style.setProperty('--y',100*(1-matrix[b][i][ref])/(1-floor)+'%');
      number.textContent=i===ref?'Reference':current[i];
      const [best,second]=ranks[b][i];
      values[0].textContent=actions[best];
      values[1].textContent=actions[second];
      values[2].textContent=(scores[b][i][best]-scores[b][i][second]).toFixed(2);
      strips[i].querySelector('.active')?.classList.remove('active');
      strips[i].children[b].classList.add('active');
    });
  }

  function compare(){
    matrix=omit.checked?reduced:cosine;
    floor=omit.checked?0.60:0.95;
    ref=arms.indexOf(reference.value);
    drawTraces();
    update();
  }
  reference.onchange=omit.onchange=compare;
  depth.oninput=update;
  actionDepth.oninput=()=>{depth.value=actionDepth.value; update();};
  for(const link of document.querySelectorAll('#preliminary-results a[data-block]')){
    link.addEventListener('click',event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      depth.value=link.dataset.block;
      update();
    });
  }
  compare();
})();
