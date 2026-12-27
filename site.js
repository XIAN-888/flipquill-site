(() => {
  'use strict';
  const section = document.body.dataset.page;
  const root = section === 'privacy' ? '../' : './';
  const picker = document.getElementById('lang');
  const url = new URL(location.href);
  const localFile = url.protocol === 'file:';
  const priorities = [...(navigator.languages || []), navigator.language];
  const locales = new Map(Object.keys(words).map(key => [key.toLowerCase(),key]));
  function supported(language) {
    const tag = String(language || '').trim().toLowerCase().replaceAll('_','-');
    if (locales.has(tag)) return locales.get(tag);
    const parts = tag.split('-');
    if (parts[0] === 'zh') {
      if (parts.includes('hans')) return 'zh-Hans';
      return ['hant', 'tw', 'hk', 'mo'].some(t => parts.includes(t)) ? 'zh-Hant' : 'zh-Hans';
    }
    if (parts[0] === 'pt') return 'pt-BR';
    return locales.get(parts[0]);
  }
  function update(lang) {
    const strings = words[lang];
    const brand = lang === 'zh-Hans' ? '纸映册 Flipquill' : lang === 'zh-Hant' ? '紙映冊 Flipquill' : 'Flipquill';
    picker.value = lang;
    document.documentElement.lang = lang;
    document.title = brand + ' · ' + strings[section];
    document.querySelector('meta[name=description]').content = strings[section === 'privacy' ? 'device' : 'intro'];
    document.querySelectorAll('[data-word]').forEach(node => { node.textContent = strings[node.dataset.word] });
    document.querySelectorAll('[data-dest]').forEach(link => {
      const help = link.dataset.dest === 'support';
      link.href = root + (help ? '' : 'privacy/') + (localFile ? 'index.html' : '') + '?lang=' + lang + (help ? '#support' : '');
    });
    const email = document.querySelector('.email');
    email.setAttribute('aria-label', strings.mail + ' · ' + email.textContent);
    document.getElementById('picker').hidden = false;
  }
  update(supported(url.searchParams.get('lang')) || priorities.map(supported).find(Boolean) || 'en');
  picker.addEventListener('change', () => {
    const chosen = supported(picker.value);
    if (!chosen) return;
    update(chosen);
    if (localFile) return;
    const current = new URL(location.href);
    current.searchParams.set('lang',chosen);
    history.replaceState(null, '', current.href);
  });
})();
