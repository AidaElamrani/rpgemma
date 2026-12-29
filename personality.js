function enablePairBreakdown(section) {
  const panel = section.querySelector('#pair-results');
  const buttons = section.querySelectorAll('.heat button');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const cell of buttons) cell.setAttribute('aria-pressed', String(cell === button));
      const template = section.querySelector('#results-' + button.dataset.pair);
      panel.replaceChildren(template.content.cloneNode(true));
    });
  }
}
enablePairBreakdown(document.getElementById('personality-swaps'));
