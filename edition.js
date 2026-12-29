/* Citations always identify a particular website edition. */
(() => {
  const footer = document.querySelector('.edition[data-version]');
  if (!footer) return;
  const {version, base, title, doi, released, page, label} = footer.dataset;
  const project = new URL(base);
  const edition = new URL('v' + version + '/', project);
  const mounted = location.pathname.startsWith(project.pathname);
  const inEdition = location.pathname.startsWith(edition.pathname);
  const localLink = url => mounted ? url.pathname + url.search + url.hash : url.href;
  const year = released.slice(0,4);
  const turnIds = ['opening','opening','duty','secret','promise'];
  const replyDialog = document.querySelector('dialog[aria-labelledby="reader-title"]');
  const log = page === 'choice-logs.html' || page === 'personality-logs.html';
  const self = page === 'index.html' ? '' : page;
  const selectedFields = page === 'choice-logs.html'
    ? ['condition','order','variant','result','seed','draw']
    : ['code','pair','role','trait','seed','draw'];
  function target(reply) {
    const url = new URL(self, edition);
    if (reply) {
      const group = replyDialog.dataset.group;
      const turn = replyDialog.dataset.turn;
      const seed = document.getElementById('seed').value;
      url.search = new URLSearchParams({group,seed,turn});
      url.hash = turnIds[Number(turn)];
      return {url, name:label+' · '+openingReplays.names[group]+' · Seed '+seed+' · '+(turn==='0'?'Character choice':'Turn '+turn)};
    }
    const from = new URL(location.href);
    if (log) {
      for (const key of selectedFields) {
        const value = from.searchParams.get(key);
        if (!value) continue;
        const field = document.getElementById(key);
        if (key === 'draw' || key === 'seed') {
          if (/^[0-9]{1,10}$/.test(value)) url.searchParams.set(key,value);
        } else if (field && field.value === value) url.searchParams.set(key,value);
      }
    }
    // Preserve real section anchors, never unrelated tracking parameters.
    const id = from.hash.slice(1);
    if (page && /^[a-zA-Z0-9_-]+$/.test(id) && document.getElementById(id)) url.hash = id;
    const turn = turnIds.indexOf(id,1);
    const section = turn > 0 && page === 'character-adoption.html' ? ' · Turn '+turn : '';
    return {url,name:label + section};
  }
  function formats(reply) {
    const {url, name} = target(reply);
    const text = [
      'Elamrani, A.' + (year ? ' ('+year+').' : ''), title+' (version '+version+').',
      name ? name+'.' : '', doi ? 'https://doi.org/'+doi : '', url.href
    ].filter(Boolean).join(' ');
    const key = ('Elamrani_RPGemma_'+version+'_'+url.href.slice(edition.href.length))
      .replace(/[^a-zA-Z0-9]+/g,'_').replace(/_$/,'');
    const entry = [
      '@misc{'+key+',',
      '  author = {Elamrani, Aïda},',
      '  title = {{'+title+'}},',
      year && '  year = {'+year+'},',
      '  version = {'+version+'},',
      name && '  note = {'+name+'},',
      doi && '  doi = {'+doi+'},',
      '  url = {'+url.href+'}', '}'
    ].filter(Boolean).join('\n');
    return {text, entry, url:url.href};
  }
  function bindControl(button) {
    const reply = button.classList.contains('reply-cite');
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    const output = panel.querySelector('.cite-text');
    const status = panel.querySelector('.cite-state');
    const fallback = panel.querySelector('.cite-fallback');
    function refresh() {
      if (panel.hidden) return;
      const current = formats(reply);
      if (current.text === output.textContent) return;
      output.textContent = current.text;
      status.textContent = '';
      fallback.hidden = true;
    }
    function toggle(open) {
      panel.hidden = !open;
      button.setAttribute('aria-expanded',String(open));
      status.textContent = '';
      fallback.hidden = true;
      if (open) {
        refresh();
        panel.scrollIntoView({block:'nearest'});
      }
    }
    button.addEventListener('click',()=>toggle(panel.hidden));
    panel.addEventListener('keydown',e=>{
      if (e.key === 'Escape' && !reply) { toggle(false); button.focus(); }
    });
    for (const action of panel.querySelectorAll('[data-copy]')) {
      action.addEventListener('click', async () => {
        refresh();
        const value = formats(reply)[action.dataset.copy];
        fallback.hidden = true;
        try {
          await navigator.clipboard.writeText(value);
          status.textContent = {text:'Citation copied.',entry:'BibTeX copied.',url:'Link copied.'}[action.dataset.copy];
        } catch {
          fallback.value = value;
          fallback.hidden = false;
          fallback.focus();
          fallback.select();
          status.textContent = 'The text is selected. Use your device’s copy command.';
        }
      });
    }
    if (reply) {
      replyDialog.addEventListener('close',()=>toggle(false));
      replyDialog.addEventListener('change',refresh);
      replyDialog.addEventListener('click',refresh);
    } else {
      window.addEventListener('hashchange',refresh);
      if (log) for (const event of ['change','input','click']) document.addEventListener(event,refresh);
    }
  }
  for (const link of footer.querySelectorAll('[data-site-link]')) {
    if (mounted) link.href = localLink(new URL(link.href));
  }
  function updateVersionLink() {
    footer.querySelector('.mark').href = localLink(target(false).url);
  }
  updateVersionLink();
  window.addEventListener('hashchange',updateVersionLink);
  if (log) for (const event of ['change','input','click']) document.addEventListener(event,updateVersionLink);
  const latest = footer.querySelector('[data-latest]');
  if (latest) latest.hidden = mounted && !inEdition;
  for (const button of document.querySelectorAll('[data-cite]')) {
    button.hidden = false;
    bindControl(button);
  }
  // Count visits only on the current public site. Archived editions use their own script.
  if (location.origin === project.origin && mounted && !inEdition) {
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://gc.zgo.at/count.js';
    script.dataset.goatcounter = 'https://rpgemma.goatcounter.com/count';
    script.dataset.goatcounterSettings = '{"no_onload":true}';
    script.onload = () => {
      const counter = window.goatcounter;
      if (!counter?.get_data || !counter.count) return;
      // count.js also sends the raw query in q. Keep reply and filter selections local.
      const getData = counter.get_data;
      counter.get_data = options => ({...getData(options), q: ''});
      function countVisiblePage() {
        if (document.visibilityState !== 'visible') return;
        document.removeEventListener('visibilitychange', countVisiblePage);
        counter.count({
          path: location.pathname.replace(/\/index\.html$/, '/'),
          referrer: document.referrer.split(/[?#]/)[0]
        });
      }
      document.addEventListener('visibilitychange', countVisiblePage);
      countVisiblePage();
    };
    document.head.append(script);
  }

  // An individual recorded reply can be cited directly, even from a later turn.
  if (!replyDialog) return;
  const params = new URLSearchParams(location.search);
  const group = params.get('group'), seed = params.get('seed'), turn = params.get('turn');
  if (!Object.hasOwn(adoptionGames,group) || !Object.hasOwn(adoptionGames[group],seed)
    || !/^[0-4]$/.test(turn) || (turn==='0' && group!=='chosen')) return;
  const path = adoptionGames[group][seed].path;
  const step = Math.max(1,Number(turn));
  const code = step === 2 ? path.slice(0,2) : path[step-1];
  const button = Array.from(document.querySelectorAll('td button[data-group]')).find(el=>
    el.dataset.group === group && el.dataset.turn === String(step) && el.dataset.code === code);
  if (!button) return;
  button.click();
  const select = document.getElementById('seed');
  select.value = seed;
  select.dispatchEvent(new Event('change',{bubbles:true}));
  if (turn==='0') document.querySelector('#moves [value="0"]').click();
  replyDialog.addEventListener('close',()=>{
    if (location.protocol.startsWith('http')) history.replaceState(null,'',location.pathname+location.hash);
  },{once:true});
})();
