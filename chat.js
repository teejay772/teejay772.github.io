/* "Message TJ": a chat-style box in the corner of the homepage.
   Visitors type a message (and an email if they want a reply); it is delivered to TJ's inbox
   through FormSubmit (formsubmit.co), because a GitHub Pages site has no server of its own.
   FormSubmit sends one activation email to TJ before the first message goes through. */
(() => {
  'use strict';
  const TO = 'thejanieganegoda@gmail.com';
  const ENDPOINT = `https://formsubmit.co/ajax/${TO}`;

  const css = `
.chat-btn{position:fixed;right:20px;bottom:20px;z-index:20;display:flex;align-items:center;gap:8px;font-family:var(--mono);font-size:13px;
  background:var(--accent);color:var(--bg);border:0;border-radius:999px;padding:11px 18px;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.18)}
.chat-btn:hover{opacity:.92}
.chat-btn:focus-visible,.chat-panel button:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
.chat-panel{position:fixed;right:20px;bottom:76px;z-index:21;width:min(360px,calc(100vw - 32px));max-height:calc(100vh - 110px);display:flex;flex-direction:column;
  background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.22);overflow:hidden;font-size:15px;line-height:1.5}
.chat-panel[hidden]{display:none}
.chat-top{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--line)}
.chat-top .av{width:32px;height:32px;border-radius:50%;background:var(--accent);color:var(--bg);display:grid;place-items:center;font-family:var(--display);font-weight:600;font-size:14px}
.chat-top b{font-family:var(--display);font-size:16px}
.chat-top small{display:block;font-family:var(--mono);font-size:11px;color:var(--muted)}
.chat-top .x{margin-left:auto;background:none;border:0;color:var(--muted);font-size:22px;line-height:1;cursor:pointer;padding:4px 6px;border-radius:6px}
.chat-log{padding:14px;display:flex;flex-direction:column;gap:8px;overflow-y:auto;flex:1}
.bubble{max-width:85%;padding:9px 13px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere}
.bubble.them{background:var(--accent-soft);color:var(--ink);border-bottom-left-radius:4px;align-self:flex-start}
.bubble.me{background:var(--accent);color:var(--bg);border-bottom-right-radius:4px;align-self:flex-end}
.chat-form{display:flex;flex-direction:column;gap:8px;padding:12px 14px 14px;border-top:1px solid var(--line)}
.chat-form input,.chat-form textarea{font:inherit;font-size:14.5px;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:8px 11px;width:100%}
.chat-form input:focus,.chat-form textarea:focus{outline:none;border-color:var(--accent)}
.chat-form textarea{resize:none;min-height:70px}
.chat-form .row{display:flex;gap:8px}
.chat-form button{align-self:flex-end;font-family:var(--mono);font-size:13px;background:var(--accent);color:var(--bg);border:0;border-radius:999px;padding:8px 18px;cursor:pointer}
.chat-form button:disabled{opacity:.5;cursor:default}
.chat-form .hp{position:absolute;left:-9999px}
@media print{.chat-btn,.chat-panel{display:none}}`;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'chat-btn';
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'chat-panel');
  btn.textContent = '💬 Message TJ';

  const panel = document.createElement('div');
  panel.className = 'chat-panel';
  panel.id = 'chat-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Send TJ a message');
  panel.innerHTML = `
    <div class="chat-top">
      <span class="av" aria-hidden="true">TJ</span>
      <div><b>TJ</b><small>Usually replies by email</small></div>
      <button class="x" type="button" aria-label="Close">×</button>
    </div>
    <div class="chat-log" aria-live="polite">
      <div class="bubble them">Hi, I’m TJ. Leave me a message and I’ll get back to you.</div>
    </div>
    <form class="chat-form">
      <textarea name="message" required maxlength="3000" placeholder="Your message" aria-label="Your message"></textarea>
      <div class="row">
        <input name="name" maxlength="100" placeholder="Name" aria-label="Your name" autocomplete="name">
        <input name="email" type="email" maxlength="200" placeholder="Email, for a reply" aria-label="Your email, for a reply" autocomplete="email">
      </div>
      <input class="hp" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">
      <button type="submit">Send</button>
    </form>`;

  document.body.append(panel, btn);
  const log = panel.querySelector('.chat-log');
  const form = panel.querySelector('form');
  const send = form.querySelector('button[type=submit]');

  const say = (text, who) => {
    const b = document.createElement('div');
    b.className = `bubble ${who}`;
    b.textContent = text;
    log.appendChild(b);
    log.scrollTop = log.scrollHeight;
  };

  const open = show => {
    panel.hidden = !show;
    btn.setAttribute('aria-expanded', String(show));
    if (show) form.elements.message.focus(); else btn.focus();
  };
  btn.addEventListener('click', () => open(panel.hidden));
  panel.querySelector('.x').addEventListener('click', () => open(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) open(false); });
  form.elements.message.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) form.requestSubmit();
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const message = form.elements.message.value.trim();
    if (!message) return;
    if (form.elements._honey.value) return;                       // a bot filled the hidden field
    say(message, 'me');
    send.disabled = true;
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: form.elements.name.value.trim() || 'Someone',
          email: form.elements.email.value.trim() || 'no email given',
          message,
          _subject: 'New message from teejay772.github.io',
          _template: 'box',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || String(data.success) !== 'true') throw new Error(data.message || res.status);
      form.elements.message.value = '';
      say(form.elements.email.value.trim()
        ? 'Thank you, it’s in my inbox. I’ll reply by email.'
        : 'Thank you, it’s in my inbox. Add your email next time if you’d like a reply.', 'them');
    } catch {
      say(`Sorry, that didn’t go through. You can email me at ${TO}.`, 'them');
    } finally {
      send.disabled = false;
    }
  });
})();
