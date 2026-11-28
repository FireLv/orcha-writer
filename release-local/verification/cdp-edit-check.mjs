const targets = await (await fetch('http://127.0.0.1:9223/json')).json();
const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
let id = 0; const pending = new Map();
ws.onmessage = event => { const message = JSON.parse(event.data); if (message.id && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); } };
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
function send(method, params = {}) { return new Promise(resolve => { const requestId = ++id; pending.set(requestId, resolve); ws.send(JSON.stringify({ id: requestId, method, params })); }); }
await send('Runtime.evaluate', { expression: "document.querySelector('.cm-content')?.focus(); document.querySelector('.cm-content')?.click();" });
await send('Input.insertText', { text: 'X' });
await new Promise(resolve => setTimeout(resolve, 900));
const expression = "(() => ({ unsavedDots: document.querySelectorAll('.unsaved-dot').length, status: Array.from(document.querySelectorAll('.statusbar-item')).map(i => ({ text: i.innerText, cls: i.className })), tabClasses: Array.from(document.querySelectorAll('.tab')).map(t => t.className), textTail: document.querySelector('.cm-content')?.innerText.slice(0, 80) }))()";
const response = await send('Runtime.evaluate', { expression, returnByValue: true });
console.log(JSON.stringify(response.result?.result?.value ?? response, null, 2));
ws.close();