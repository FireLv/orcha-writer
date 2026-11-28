const targets = await (await fetch('http://127.0.0.1:9223/json')).json();
const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
ws.onmessage = event => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message);
    pending.delete(message.id);
  }
};
await new Promise((resolve, reject) => {
  ws.onopen = resolve;
  ws.onerror = reject;
});
function send(method, params = {}) {
  return new Promise(resolve => {
    const requestId = ++id;
    pending.set(requestId, resolve);
    ws.send(JSON.stringify({ id: requestId, method, params }));
  });
}
const expression = '(() => ({ title: document.title, ready: document.readyState, url: location.href, bodyText: document.body.innerText.slice(0, 600), unsavedDots: document.querySelectorAll(".unsaved-dot").length, tabs: Array.from(document.querySelectorAll(".tab")).map(tab => ({ text: tab.innerText, cls: tab.className })), status: Array.from(document.querySelectorAll(".statusbar-item")).map(item => ({ text: item.innerText, cls: item.className })), editors: document.querySelectorAll(".cm-editor").length, searchPanels: document.querySelectorAll(".search-panel").length }))()';
const response = await send('Runtime.evaluate', { expression, returnByValue: true });
console.log(JSON.stringify(response.result?.result?.value ?? response, null, 2));
ws.close();