// 소설을 책장처럼 한 쪽씩 넘겨 읽는 화면. 원고는 novel.html의 #novel을 복사해서 보여 준다.
;(() => {
  const { $, element } = Lumina
  const N = LuminaNovel
  const { settings, save } = N
  const chapters = [...document.querySelectorAll('#novel section')]
  const titles = chapters.map((c) => c.querySelector('h2').textContent)
  const calm = matchMedia('(prefers-reduced-motion:reduce)')
  const mode = () => settings.mode || (N.touch() ? 'book' : 'scroll')

  const root = element('div')
  root.id = 'pager'
  root.hidden = true
  root.setAttribute('role', 'dialog')
  root.setAttribute('aria-modal', 'true')
  root.setAttribute('aria-label', '책으로 읽기')
  root.innerHTML = `
    <div class="pgBar">
      <button type="button" data-do="close" aria-label="책 닫기">✕</button>
      <select aria-label="소설 목차"></select>
      <button type="button" data-do="smaller" aria-label="글자 작게">A−</button>
      <button type="button" data-do="larger" aria-label="글자 크게">A+</button>
      <button type="button" data-do="night" aria-label="야간 모드">☾</button>
      <button type="button" data-do="scroll" aria-label="스크롤로 읽기">↕</button>
    </div>
    <div class="pgStage" tabindex="-1">
      <div class="pgSheet" data-w="left"></div>
      <div class="pgSheet" data-w="right"></div>
      <div class="pgLeaf" aria-hidden="true"><div class="pgSheet" data-w="front"></div><div class="pgSheet" data-w="back"></div></div>
      <div class="pgSheet" data-w="probe" aria-hidden="true"></div>
      <p class="pgHint"><span>오른쪽을 누르거나 밀면 다음 쪽</span><span>가운데를 누르면 메뉴</span></p>
    </div>
    <div class="pgFoot"><span class="pgName" translate="no" lang="ko"></span><span class="pgCount"></span></div>`
  document.body.append(root)
  const q = (s) => root.querySelector(s)
  const stage = q('.pgStage'), leaf = q('.pgLeaf'), picker = q('select')
  const sheet = {}
  for (const box of root.querySelectorAll('.pgSheet')) {
    const area = element('div'), flow = element('div')
    area.className = 'pgArea'
    flow.className = 'pgFlow'
    flow.lang = 'ko'
    flow.setAttribute('translate', 'no')
    area.append(flow)
    box.append(area)
    sheet[box.dataset.w] = { box, area, flow, chapter: -1 }
  }
  titles.forEach((title, i) => {
    const option = new Option(title, i)
    option.lang = 'ko'
    option.setAttribute('translate', 'no')
    picker.add(option)
  })

  let at = { c: 0, p: 0 }, spread = false, step = 0, counts = {}, turning = null, open = false, anchor = null
  const size = () => (spread ? 2 : 1)

  function fill(name, c, p) {
    const s = sheet[name]
    const blank = c < 0 || c >= chapters.length || p < 0 || (counts[c] !== undefined && p >= counts[c])
    s.box.classList.toggle('blank', blank)
    if (blank) return
    if (s.chapter !== c) {
      const copy = chapters[c].cloneNode(true)
      copy.removeAttribute('id')
      copy.querySelectorAll('[id]').forEach((x) => { x.dataset.at = x.id; x.removeAttribute('id') })
      s.flow.replaceChildren(copy)
      s.chapter = c
    }
    s.flow.style.transform = 'translateX(' + -p * step + 'px)'
  }
  function count(c) {
    if (counts[c] === undefined) {
      fill('probe', c, 0)
      const last = sheet.probe.flow.querySelector('section').lastElementChild.getClientRects()
      const right = Math.max(...[...last].map((r) => r.left)) - sheet.probe.flow.getBoundingClientRect().left
      counts[c] = Math.floor((right + 2) / step) + 1
    }
    return counts[c]
  }
  // 문단이 시작하는 쪽을 찾는다.
  function pageOf(c, id) {
    count(c)
    fill('probe', c, 0)
    const p = id && sheet.probe.flow.querySelector('[data-at="' + CSS.escape(id) + '"]')
    if (!p) return 0
    const x = p.getClientRects()[0].left - sheet.probe.flow.getBoundingClientRect().left
    return Math.floor((x + 2) / step)
  }
  function firstLine() {
    fill('probe', at.c, 0)
    const x0 = sheet.probe.flow.getBoundingClientRect().left
    let through = null
    for (const p of sheet.probe.flow.querySelectorAll('p')) {
      const page = Math.floor((p.getClientRects()[0].left - x0 + 2) / step)
      if (page >= at.p) return page < at.p + size() ? p.dataset.at : through
      through = p.dataset.at
    }
    return through
  }
  function near(d) {
    const p = at.p + d * size()
    if (p >= 0 && p < count(at.c)) return { c: at.c, p }
    const c = at.c + d
    if (c < 0 || c >= chapters.length) return null
    return { c, p: d > 0 ? 0 : Math.floor((count(c) - 1) / size()) * size() }
  }
  function show(keep) {
    count(at.c)
    fill('left', at.c, at.p)
    if (spread) fill('right', at.c, at.p + 1)
    leaf.classList.remove('on')
    const n = count(at.c), end = Math.min(n, at.p + size())
    q('.pgName').textContent = titles[at.c]
    q('.pgCount').textContent = (end > at.p + 1 ? at.p + 1 + '–' + end : at.p + 1) + ' / ' + n
    root.style.setProperty('--read', (at.c + end / n) / chapters.length)
    picker.value = at.c
    if (!keep) {
      anchor = firstLine()
      settings.position = anchor
      N.bookmark(anchor)
      save()
    }
  }
  function layout() {
    if (!open) return
    settle(false)
    const w = root.clientWidth, h = root.clientHeight
    spread = w >= 900 && w > h * 1.15
    root.classList.toggle('spread', spread)
    root.style.setProperty('--size', N.sizeNow() + 'px')
    const area = sheet.probe.area
    const width = area.clientWidth
    step = width + 40
    root.style.setProperty('--col', width + 'px')
    counts = {}
    at.p = Math.floor(pageOf(at.c, anchor) / size()) * size()
    show(true)
    q('[data-do=smaller]').disabled = N.sizeNow() === 15
    q('[data-do=larger]').disabled = N.sizeNow() === 30
    q('[data-do=night]').textContent = settings.dark ? '☀' : '☾'
  }

  // 책장은 왼쪽 끝(두 쪽일 때는 가운데)을 축으로 넘어간다. t는 0에서 1까지다.
  function begin(d) {
    const to = near(d)
    if (!to) return false
    const from = d > 0 ? at : to, next = d > 0 ? to : at
    if (spread) {
      fill('left', from.c, from.p)
      fill('front', from.c, from.p + 1)
      fill('back', next.c, next.p)
      fill('right', next.c, next.p + 1)
    } else {
      fill('left', next.c, next.p)
      fill('front', from.c, from.p)
    }
    leaf.style.transition = 'none'
    leaf.classList.add('on')
    turning = { d, to, t: 0 }
    bend(0)
    return true
  }
  function bend(t) {
    turning.t = t
    const turned = turning.d > 0 ? t : 1 - t
    leaf.style.transform = 'rotateY(' + -180 * turned + 'deg)'
    stage.style.setProperty('--shade', Math.sin(Math.PI * turned).toFixed(3))
  }
  let ending
  function settle(animate = true, done = true) {
    if (!turning) return
    const now = turning
    const finish = () => {
      clearTimeout(ending)
      if (turning !== now) return
      turning = null
      if (done) at = now.to
      show(!done)
    }
    if (!animate || calm.matches) return finish()
    const time = Math.round(180 + 300 * (done ? 1 - now.t : now.t))
    leaf.getBoundingClientRect()
    leaf.style.transition = 'transform ' + time + 'ms cubic-bezier(.3,.1,.3,1)'
    bend(done ? 1 : 0)
    now.closing = true
    ending = setTimeout(finish, time + 20)
  }
  function turn(d) {
    settle(false)
    root.classList.remove('hint')
    if (begin(d)) settle()
    else root.classList.add('menu')
  }

  function read(id) {
    const point = document.getElementById(id) || chapters[0]
    const c = chapters.indexOf(point.closest('section'))
    if (!open) {
      open = true
      root.hidden = false
      document.documentElement.classList.add('pgOpen')
      if (!history.state?.pager) history.pushState({ pager: true }, '')
    }
    root.classList.remove('menu')
    at = { c, p: 0 }
    anchor = point.matches('p') ? point.id : null
    layout()
    show()
    root.classList.toggle('hint', !settings.hinted)
    settings.hinted = true
    save()
    stage.focus({ preventScroll: true })
  }
  function shut() {
    settle(false)
    open = false
    root.hidden = true
    document.documentElement.classList.remove('pgOpen')
  }
  const leave = () => (history.state?.pager ? history.back() : shut())
  addEventListener('popstate', () => { if (open) shut() })

  document.addEventListener('click', (e) => {
    const a = e.target.closest('#contents a,.bookIntro a')
    if (!a || mode() !== 'book' || e.ctrlKey || e.metaKey || e.shiftKey) return
    e.preventDefault()
    read(a.hash.slice(1))
  })
  $('#asBook').onclick = () => {
    settings.mode = 'book'
    read(N.current()?.id || 'c1')
  }
  picker.onchange = () => read(chapters[picker.value].id)
  q('.pgBar').addEventListener('click', (e) => {
    const what = e.target.closest('button')?.dataset.do
    if (what === 'close') leave()
    if (what === 'smaller' || what === 'larger') {
      settings.size = N.sizeNow() + (what === 'larger' ? 1 : -1)
      settings.sized = true
    }
    if (what === 'night') settings.dark = !settings.dark
    if (what && !['close', 'scroll'].includes(what)) {
      N.apply()
      save()
      layout()
    }
    if (what === 'scroll') {
      settings.mode = 'scroll'
      save()
      const id = anchor
      addEventListener('popstate', () => setTimeout(() => document.getElementById(id)?.scrollIntoView(), 30), { once: true })
      leave()
    }
  })

  let press = null
  stage.addEventListener('pointerdown', (e) => {
    if (e.button || !e.isPrimary) return
    settle(false)
    press = { x: e.clientX, y: e.clientY, time: e.timeStamp }
    try { stage.setPointerCapture(e.pointerId) } catch {}
  })
  stage.addEventListener('pointermove', (e) => {
    if (!press || !e.isPrimary) return
    const dx = e.clientX - press.x, width = stage.clientWidth
    if (!turning) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(e.clientY - press.y)) return
      press.moved = true
      if (!begin(dx < 0 ? 1 : -1)) return
      root.classList.remove('hint', 'menu')
    }
    bend(Math.min(1, Math.max(0, (-dx * turning.d) / (width * 0.8))))
  })
  function release(e) {
    if (!press || !e.isPrimary) return
    const { x, y, time, moved } = press, dx = e.clientX - x
    press = null
    if (turning) {
      const quick = e.timeStamp - time < 300 && Math.abs(dx) > 24
      return settle(true, e.type === 'pointerup' && (quick || turning.t > 0.3))
    }
    if (moved || e.type !== 'pointerup' || Math.hypot(dx, e.clientY - y) > 12) return
    const where = (e.clientX - stage.getBoundingClientRect().left) / stage.clientWidth
    if (where < 0.28) turn(-1)
    else if (where > 0.62) turn(1)
    else {
      root.classList.remove('hint')
      root.classList.toggle('menu')
    }
  }
  stage.addEventListener('pointerup', release)
  stage.addEventListener('pointercancel', release)
  addEventListener('keydown', (e) => {
    if (!open || e.target === picker || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.key === 'Escape') return leave()
    if (e.key === ' ' && e.target.matches('button')) return
    const d = { ArrowRight: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowLeft: -1, PageUp: -1 }[e.key]
    if (!d) return
    e.preventDefault()
    turn(d)
  })
  let later
  new ResizeObserver(() => {
    clearTimeout(later)
    later = setTimeout(layout, 80)
  }).observe(root)
  document.fonts?.ready.then(layout)
  N.reading = () => open
})()
