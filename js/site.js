// 모든 페이지는 같은 깊이에 있다. 상대 주소를 사용해 GitHub Pages 하위 경로도 지원한다.
window.Lumina = (() => {
  const menu = {
    game: '게임 소개',
    spirits: '정령 소개',
    novel: '소설',
    news: '새소식',
    devnotes: '개발노트',
    community: '커뮤니티',
    fanart: '팬아트',
  }
  const spirits = { pong: '퐁', hwiri: '휘리', mungge: '뭉게' }
  const gameUrl = ['localhost', '127.0.0.1'].includes(location.hostname)
    ? 'http://localhost:8000/'
    : 'https://starful.github.io/lumischool_game/'
  const section = document.body.dataset.section
  const page = location.pathname.split('/').pop() || 'index.html'
  const $ = (selector) => document.querySelector(selector)

  // 사용자 입력과 게시글 제목은 HTML로 해석하지 않는다.
  function element(tag, text = '') {
    const node = document.createElement(tag)
    node.textContent = text
    return node
  }
  function link(text, url) {
    const a = element('a', text)
    a.href = url
    return a
  }
  function navigation(target, items, active) {
    for (const [id, title] of Object.entries(items)) {
      const a = link(title, id + '.html')
      if (id === active) a.setAttribute('aria-current', 'page')
      target.append(a)
    }
  }
  function mountHeader() {
    const header = $('header')
    header.innerHTML = `<div class="wrap bar">
<a class="logo" href="./"><img src="assets/pong.webp" alt="">루미나 정령학교</a>
<nav id="mainNav" aria-label="주 메뉴"></nav>
<label class="languageBox">
<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>
<select id="siteLanguage" aria-label="언어">
<option value="ko" lang="ko" translate="no">한국어</option>
<option value="en" lang="en">English</option>
<option value="ja" lang="ja">日本語</option>
<option value="zh-CN" lang="zh-CN">简体中文</option>
</select></label>
<a class="btn play" href="${gameUrl}"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 5h8q4 0 5 6l1 6q0 5-6-1H8q-6 6-6 1l1-6q1-6 5-6Z M6 11h4M8 9v4m7-1h.2m2-2h.2"/></svg>게임 시작</a>
<button type="button" class="menuSwitch" aria-label="메뉴 열기" aria-expanded="false" aria-controls="mainNav">☰</button></div>`
    const nav = $('#mainNav')
    navigation(nav, menu, section)
    const toggle = $('.menuSwitch')
    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open))
      toggle.setAttribute('aria-label', SchoolLanguage.t(open ? '메뉴 닫기' : '메뉴 열기'))
      toggle.textContent = open ? '×' : '☰'
      nav.classList.toggle('expanded', open)
    }
    toggle.onclick = () => setOpen(!nav.classList.contains('expanded'))
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('expanded')) {
        setOpen(false)
        toggle.focus()
      }
    })
    document.querySelectorAll('a.play').forEach((a) => (a.href = gameUrl))
    const shelf = $('.shelf div')
    if (shelf) navigation(shelf, spirits, page.replace('.html', ''))
  }
  function mountFooter() {
    const footer = $('footer')
    if (footer.hasAttribute('data-journal')) return
    footer.append(link(footer.dataset.home || '루미나 정령학교', './'), link('맨 위로 ↑', '#'))
  }
  // 카테고리 분리 이전의 북마크와 1화 공개 이전의 장 번호를 처리한다.
  function legacyRoute() {
    const key = location.hash.slice(1)
    if (page === 'index.html') {
      const routes = {
        ...Object.fromEntries(Object.keys(menu).map((k) => [k, k])),
        stories: 'spirits',
        dex: 'spirits',
        board: 'community',
        notes: 'devnotes',
        movies: 'game',
      }
      if (Object.hasOwn(routes, key)) location.replace(routes[key] + '.html')
    }
    if (page === 'news.html' && key === 'devnotes') location.replace('devnotes.html')
    if (/^ch\d+$/.test(key)) {
      if (!$('.chapter')) location.replace('pong.html#ch1')
      else if (key !== 'ch1') location.replace('#ch1')
    }
  }
  // 영상과 작성 폼은 같은 대화상자 수명 주기를 사용한다.
  function openDialog(label, ...nodes) {
    const dialog = $('dialog')
    const close = element('button', '×')
    close.id = 'close'
    close.setAttribute('aria-label', '닫기')
    close.onclick = () => dialog.close()
    dialog.setAttribute('aria-label', label)
    dialog.replaceChildren(close, ...nodes)
    SchoolLanguage.translate(dialog)
    dialog.showModal()
    dialog.scrollTop = 0
    return dialog
  }
  mountHeader()
  mountFooter()
  legacyRoute()
  window.addEventListener('hashchange', legacyRoute)
  return { $, element, link, openDialog, page }
})()
