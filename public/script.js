const state = {
  mode: 'chat',
  history: JSON.parse(localStorage.getItem('nebula-history') || '[]'),
  conversation: JSON.parse(localStorage.getItem('nebula-conversation') || '[]')
};

const modes = {
  chat: {
    title: 'Chat with Nebula Core',
    hint: 'Mode: Chat',
    placeholder: 'Ask anything, brainstorm, code, summarize…'
  },
  image: {
    title: 'Generate images',
    hint: 'Mode: Image',
    placeholder: 'Describe the image you want in vivid detail…'
  },
  video: {
    title: 'Generate cinematic video clips',
    hint: 'Mode: Video',
    placeholder: 'Describe a short video scene with motion, camera, mood…'
  }
};

const messagesEl = document.getElementById('messages');
const messageTemplate = document.getElementById('messageTemplate');
const promptInput = document.getElementById('promptInput');
const composerForm = document.getElementById('composerForm');
const historyList = document.getElementById('historyList');
const headline = document.getElementById('headline');
const modeHint = document.getElementById('modeHint');
const modeBadge = document.getElementById('modeBadge');
const backendBadge = document.getElementById('backendBadge');

function saveConversation() {
  localStorage.setItem('nebula-conversation', JSON.stringify(state.conversation.slice(-20)));
}

function saveHistoryItem(prompt, mode) {
  const item = { prompt, mode, createdAt: Date.now() };
  state.history.unshift(item);
  state.history = state.history.slice(0, 16);
  localStorage.setItem('nebula-history', JSON.stringify(state.history));
  renderHistory();
}

function setMode(mode) {
  state.mode = mode;
  document.querySelectorAll('.mode-btn').forEach((btn) => btn.classList.toggle('active', btn.dataset.mode === mode));
  headline.textContent = modes[mode].title;
  modeHint.textContent = modes[mode].hint;
  modeBadge.textContent = mode[0].toUpperCase() + mode.slice(1);
  promptInput.placeholder = modes[mode].placeholder;
}

function appendMessage(role, content, { html = false } = {}) {
  const node = messageTemplate.content.firstElementChild.cloneNode(true);
  node.classList.add(role);
  node.querySelector('.meta').textContent = role === 'user' ? 'You' : 'Nebula Core';
  const bubble = node.querySelector('.bubble');
  if (html) bubble.innerHTML = content;
  else bubble.textContent = content;
  messagesEl.appendChild(node);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return bubble;
}

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

async function streamInto(element, text) {
  element.textContent = '';
  for (let i = 0; i < text.length; i += 4) {
    element.textContent += text.slice(i, i + 4);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    await new Promise((resolve) => setTimeout(resolve, 8));
  }
}

async function callApi(path, payload) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function renderHistory() {
  historyList.innerHTML = '';
  if (!state.history.length) {
    const empty = document.createElement('div');
    empty.className = 'history-item';
    empty.textContent = 'No prompts yet.';
    historyList.appendChild(empty);
    return;
  }

  state.history.forEach((item) => {
    const button = document.createElement('button');
    button.className = 'history-item';
    button.innerHTML = `${escapeHtml(item.prompt.slice(0, 58) || 'Untitled')}<small>${item.mode.toUpperCase()}</small>`;
    button.onclick = () => {
      setMode(item.mode);
      promptInput.value = item.prompt;
      promptInput.focus();
    };
    historyList.appendChild(button);
  });
}

function restoreConversation() {
  messagesEl.innerHTML = '';
  if (!state.conversation.length) {
    appendMessage('assistant', 'Nebula Core is ready. Chat, generate images, or make short AI video clips from one Vercel project.');
    return;
  }

  state.conversation.forEach((item) => {
    appendMessage(item.role, item.content, { html: Boolean(item.html) });
  });
}

async function checkBackend() {
  try {
    const response = await fetch('/api/health');
    if (!response.ok) throw new Error('Offline');
    backendBadge.textContent = 'Online';
    backendBadge.className = 'badge ok';
  } catch {
    backendBadge.textContent = 'Offline';
    backendBadge.className = 'badge fail';
  }
}

async function submitPrompt(prompt) {
  appendMessage('user', prompt);
  state.conversation.push({ role: 'user', content: prompt, html: false });
  saveConversation();
  saveHistoryItem(prompt, state.mode);

  const loadingBubble = appendMessage('assistant', state.mode === 'chat' ? 'Thinking…' : 'Generating…');

  try {
    if (state.mode === 'chat') {
      const data = await callApi('/api/chat', {
        prompt,
        messages: state.conversation
          .filter((item) => !item.html)
          .map((item) => ({ role: item.role, content: item.content }))
      });
      await streamInto(loadingBubble, data.outputText || 'No response returned.');
      state.conversation.push({ role: 'assistant', content: data.outputText || 'No response returned.', html: false });
      saveConversation();
      return;
    }

    if (state.mode === 'image') {
      const data = await callApi('/api/image', { prompt, size: '1024x1024' });
      const html = `Generated image for “${escapeHtml(prompt)}”${data.imageUrl ? `<img src="${escapeHtml(data.imageUrl)}" alt="Generated image" />` : ''}${data.revisedPrompt ? `<span class="subtle">Model prompt: ${escapeHtml(data.revisedPrompt)}</span>` : ''}`;
      loadingBubble.innerHTML = html;
      state.conversation.push({ role: 'assistant', content: html, html: true });
      saveConversation();
      return;
    }

    if (state.mode === 'video') {
      const data = await callApi('/api/video', { prompt });
      const html = `Generated video for “${escapeHtml(prompt)}”${data.videoUrl ? `<video controls playsinline src="${escapeHtml(data.videoUrl)}"></video>` : ''}<span class="subtle">${escapeHtml(`${data.model || 'Runway'} · ${data.ratio || ''} · ${data.duration || ''}s`)}</span>`;
      loadingBubble.innerHTML = html;
      state.conversation.push({ role: 'assistant', content: html, html: true });
      saveConversation();
    }
  } catch (error) {
    const message = `Error: ${error.message}`;
    loadingBubble.textContent = message;
    state.conversation.push({ role: 'assistant', content: message, html: false });
    saveConversation();
  }
}

composerForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const prompt = promptInput.value.trim();
  if (!prompt) return;
  promptInput.value = '';
  promptInput.style.height = 'auto';
  await submitPrompt(prompt);
});

promptInput.addEventListener('input', () => {
  promptInput.style.height = 'auto';
  promptInput.style.height = `${Math.min(promptInput.scrollHeight, 240)}px`;
});

document.getElementById('newThreadBtn').onclick = () => {
  state.conversation = [];
  saveConversation();
  restoreConversation();
};

document.getElementById('clearChatBtn').onclick = () => {
  state.conversation = [];
  saveConversation();
  restoreConversation();
};

document.querySelectorAll('.mode-btn').forEach((btn) => {
  btn.onclick = () => setMode(btn.dataset.mode);
});

renderHistory();
restoreConversation();
setMode('chat');
checkBackend();
