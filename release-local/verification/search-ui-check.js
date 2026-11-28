(async () => {
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const setInput = value => {
    const input = document.querySelector('.search-input');
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  document.querySelector('button[aria-label="MD 源码模式"]').click();
  await sleep(300);
  document.querySelector('button[aria-label="搜索"]').click();
  await sleep(200);
  setInput('内容');
  await sleep(500);
  const marksBefore = Array.from(document.querySelectorAll('.cm-searchMatch'));
  const before = { count: marksBefore.length, texts: marksBefore.map(m => m.textContent), colors: marksBefore.map(m => getComputedStyle(m).backgroundColor), selected: document.querySelectorAll('.cm-searchMatch-selected').length, label: document.querySelector('.search-count')?.innerText };
  document.querySelector('button[title="下一个"]')?.click();
  await sleep(350);
  const marksAfter = Array.from(document.querySelectorAll('.cm-searchMatch'));
  const selected = Array.from(document.querySelectorAll('.cm-searchMatch-selected'));
  const afterNext = { count: marksAfter.length, selected: selected.length, selectedTexts: selected.map(m => m.textContent), selectedColors: selected.map(m => getComputedStyle(m).backgroundColor), label: document.querySelector('.search-count')?.innerText };
  setInput('');
  await sleep(350);
  const afterClear = { marks: document.querySelectorAll('.cm-searchMatch').length, label: document.querySelector('.search-count')?.innerText };
  document.querySelector('.search-close')?.click();
  await sleep(250);
  const afterClose = { panel: Boolean(document.querySelector('.search-panel')), marks: document.querySelectorAll('.cm-searchMatch').length };
  return { before, afterNext, afterClear, afterClose };
})()