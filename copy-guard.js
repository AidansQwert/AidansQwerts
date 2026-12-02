(() => {
  'use strict';
  const isEditable = target => target instanceof Element && Boolean(target.closest('input, textarea, select, [contenteditable="true"], [role="textbox"]'));
  const allowNativeContext = target => target instanceof Element && Boolean(target.closest('a, button, input, textarea, select, [contenteditable="true"], [role="textbox"]'));

  document.addEventListener('selectstart', event => {
    if (!isEditable(event.target)) event.preventDefault();
  });
  document.addEventListener('copy', event => {
    if (!isEditable(event.target)) event.preventDefault();
  });
  document.addEventListener('cut', event => {
    if (!isEditable(event.target)) event.preventDefault();
  });
  document.addEventListener('contextmenu', event => {
    if (!allowNativeContext(event.target)) event.preventDefault();
  });
  document.addEventListener('dragstart', event => {
    if (!allowNativeContext(event.target)) event.preventDefault();
  });
})();
