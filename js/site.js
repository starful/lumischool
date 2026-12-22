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
<a class="logo" href="./"><img class="schoolMark" src="assets/lumina-school.png" alt="루미나 정령학교"></a>
<div class="headMenu"><nav id="mainNav" aria-label="주 메뉴"></nav>
<label class="languageBox">
<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>
<select id="siteLanguage" aria-label="언어">
<option value="ko" lang="ko" translate="no">한국어</option>
<option value="en" lang="en">English</option>
<option value="ja" lang="ja">日本語</option>
<option value="zh-CN" lang="zh-CN">简体中文</option>
</select></label></div>
<button type="button" class="menuSwitch" aria-label="메뉴 열기" aria-expanded="false" aria-controls="mainNav">☰</button></div>`
    const logo = header.querySelector('.schoolMark')
    const logos = {
      ko: ['assets/lumina-school.png', '루미나 정령학교'],
      en: ['assets/lumina-school-en.png', 'Lumina Spirit School'],
      ja: ['assets/lumina-school-ja.png', 'ルミナ精霊学校'],
      'zh-CN': ['assets/lumina-school-zh-CN.png', '露米娜精灵学校'],
    }
    function updateLogo() {
      const [src, name] = logos[document.documentElement.lang] || logos.ko
      if (logo.getAttribute('src') !== src) logo.src = src
      logo.alt = name
    }
    updateLogo()
    document.addEventListener('lumina:language', updateLogo)
    const nav = $('#mainNav')
    navigation(nav, menu, section)
    // 작업실을 제공하는 로컬 서버에서만 개발 메뉴를 노출한다.
    if (['127.0.0.1:8001', 'localhost:8001'].includes(location.host)) {
      const resources = link('개발자용자료', 'storyboard/index.html')
      resources.setAttribute('translate', 'no')
      if (section === 'resources') resources.setAttribute('aria-current', 'page')
      nav.append(resources)
    }
    const toggle = $('.menuSwitch')
    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open))
      toggle.setAttribute('aria-label', SchoolLanguage.t(open ? '메뉴 닫기' : '메뉴 열기'))
      toggle.textContent = open ? '×' : '☰'
      nav.classList.toggle('expanded', open)
      header.classList.toggle('open', open)
    }
    toggle.onclick = () => setOpen(!nav.classList.contains('expanded'))
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('expanded')) {
        setOpen(false)
        toggle.focus()
      }
    })
    // 메뉴 바깥을 누르거나 PC 폭으로 넓어지면 닫는다.
    header.addEventListener('click', (event) => {
      if (event.target === header) setOpen(false)
    })
    matchMedia('(max-width: 760px), (max-height: 500px) and (pointer: coarse)').addEventListener?.('change', () => setOpen(false))
    followScroll(header)
    const shelf = $('.shelf div')
    if (shelf) navigation(shelf, spirits, page.replace('.html', ''))
  }
  // 작은 화면: 내려 읽을 때 상단을 숨기고 조금 올리면 다시 보여 준다.
  // --head는 지금 보이는 상단 높이다. 게임 소개 목차가 그 아래에 붙는다.
  function followScroll(header) {
    if (section === 'novel') return
    const small = matchMedia('(max-width: 1060px), (pointer: coarse)')
    const root = document.documentElement
    let last = scrollY, frame = 0, jump = 0
    function place(tucked) {
      header.classList.toggle('tucked', tucked)
      root.style.setProperty('--head', small.matches && !tucked ? header.offsetHeight + 'px' : '0px')
    }
    function follow() {
      frame = 0
      const y = Math.max(0, scrollY)
      const busy = header.classList.contains('open') || header.contains(document.activeElement) && header.querySelector(':focus-visible')
      if (y < 80 || busy) place(false)
      else if (Date.now() < jump || y > last + 6) place(true)
      else if (y < last - 6) place(false)
      if (Math.abs(y - last) > 6) last = y
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(follow) }
    addEventListener('scroll', queue, { passive: true })
    // 목차나 주소로 이동한 직후에는 제목을 가리지 않게 숨긴다.
    addEventListener('hashchange', () => { jump = Date.now() + 500; queue() })
    header.addEventListener('focusin', queue)
    addEventListener('resize', () => place(header.classList.contains('tucked')))
    place(false)
    if (location.hash) { jump = Date.now() + 1500; queue() }
  }
  // 휴대폰에서 나란한 카드를 옆으로 넘긴다. 모양은 device.css가 정하고 넓은 화면에는 영향이 없다.
  function mountSwipes() {
    for (const row of document.querySelectorAll('.lesson .leaves, .part .leaves, .paths, .profiles')) {
      const cards = [...row.children]
      if (cards.length < 2) continue
      row.classList.add('swipe')
      // div로 만들면 게임 소개의 좌우 교차 배치(nth-of-type) 순서가 바뀐다.
      const dots = element('aside')
      dots.setAttribute('role', 'group')
      dots.className = 'dots'
      const step = () => row.children[1].offsetLeft - row.children[0].offsetLeft
      const buttons = cards.map((_, i) => {
        const dot = element('button')
        dot.type = 'button'
        dot.setAttribute('aria-label', i + 1 + ' / ' + cards.length)
        dot.onclick = () => row.scrollTo({
          left: step() * i,
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        })
        dots.append(dot)
        return dot
      })
      function mark() {
        const end = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4
        const now = row.scrollLeft < 4 ? 0 : end ? cards.length - 1 : Math.round(row.scrollLeft / step())
        buttons.forEach((dot, i) => i === now ? dot.setAttribute('aria-current', 'true') : dot.removeAttribute('aria-current'))
      }
      row.addEventListener('scroll', mark, { passive: true })
      buttons[0].setAttribute('aria-current', 'true')
      row.after(dots)
    }
    // 순서를 바꾸면 첫 카드부터 보여 준다.
    $('#statSort')?.addEventListener('change', () => ($('.profiles').scrollLeft = 0))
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
  mountSwipes()
  legacyRoute()
  window.addEventListener('hashchange', legacyRoute)
  return { $, element, link, openDialog, page }
})()
