(() => ({
  unsavedDots: document.querySelectorAll('.unsaved-dot').length,
  statusTexts: Array.from(document.querySelectorAll('.statusbar-item')).map(i => i.innerText),
  statusClasses: Array.from(document.querySelectorAll('.statusbar-item')).map(i => i.className),
  tabClasses: Array.from(document.querySelectorAll('.tab')).map(t => t.className),
  bodyHasSaved: document.body.innerText.includes('已保存'),
}))()