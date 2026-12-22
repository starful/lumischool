;(() => {
  const { $, element, link } = Lumina
  const book = $('#novel')
  const chapters = [...book.querySelectorAll('section')]
  const picker = $('.bookTools select')
  const resume = $('#resume')
  const key = 'lumina.novel.v1'
  let settings = {}
  try { settings = JSON.parse(localStorage.getItem(key)) || {} } catch {}
  const save = () => {
    try { localStorage.setItem(key, JSON.stringify(settings)) } catch {}
  }

  for (const chapter of chapters) {
    const title = chapter.querySelector('h2').textContent
    const item = element('li')
    item.append(link(title, '#' + chapter.id))
    $('#contents ol').append(item)
    const option = new Option(title, chapter.id)
    option.lang = 'ko'
    option.setAttribute('translate','no')
    picker.add(option)
    chapter.querySelectorAll('p').forEach((p,i) => { p.id = chapter.id + '-p' + i })
  }
  picker.onchange = () => {
    const id = picker.value
    picker.blur()
    if (location.hash === '#' + id) document.getElementById(id).scrollIntoView()
    else location.hash = '#' + id
  }
  const lines = [...book.querySelectorAll('section,p')]
  function bookmark(id) {
    if (typeof id !== 'string') return
    const point = document.getElementById(id)
    if (!point || !book.contains(point)) return
    resume.href = '#' + id
    resume.hidden = false
  }
  // 원고를 새로 바꾼 뒤에는 이전 글에서 읽던 위치를 쓰지 않는다.
  if (settings.edition !== 2) {
    settings.edition = 2
    delete settings.position
    save()
  }
  bookmark(settings.position)
  // 본문 중 화면 위쪽에서 읽고 있는 문단을 찾는다.
  function current() {
    let low = 0, high = lines.length
    while (low < high) {
      const mid = (low + high) >> 1
      if (lines[mid].getBoundingClientRect().top <= 88) low = mid + 1
      else high = mid
    }
    return lines[low - 1]
  }
  function remember() {
    if (window.LuminaNovel?.reading?.()) return
    const point = current()
    if (!point) return
    picker.value = point.closest('section').id
    if (point.id === settings.position) return
    settings.position = point.id
    bookmark(point.id)
    save()
  }
  // 작은 화면에서는 내려 읽는 동안 도구 막대를 숨기고, 조금 올리면 다시 보여 준다.
  const tools = $('.bookTools')
  let timer, frame = 0, lastY = scrollY
  function follow() {
    frame = 0
    const y = Math.max(0, scrollY), box = book.getBoundingClientRect()
    const read = (innerHeight - box.top) / box.height
    tools.style.setProperty('--read', Math.min(1, Math.max(0, read)))
    if (box.top > 0 || y < lastY - 6) tools.classList.remove('away')
    else if (y > lastY + 6 && document.activeElement !== picker) tools.classList.add('away')
    if (Math.abs(y - lastY) > 6) lastY = y
  }
  addEventListener('scroll', () => {
    clearTimeout(timer)
    timer = setTimeout(remember, 160)
    if (!frame) frame = requestAnimationFrame(follow)
  }, {passive:true})
  tools.addEventListener('focusin', () => tools.classList.remove('away'))
  addEventListener('pagehide', remember)
  addEventListener('pageshow', remember)

  // 글자 크기를 직접 고르기 전에는 기기에 맞는 크기를 쓴다.
  // 예전에는 기본값 19도 저장했으므로, 19는 직접 고른 값으로 보지 않는다.
  if (settings.size === 19 && !settings.sized) delete settings.size
  const phone = matchMedia('(max-width:650px), (max-height:500px) and (pointer:coarse)')
  const tablet = matchMedia('(min-width:651px) and (min-height:501px) and (pointer:coarse)')
  const fitted = () => phone.matches ? 18 : tablet.matches ? 21 : 19
  const sizeNow = () => Math.min(30, Math.max(15, Number(settings.size) || fitted()))
  for (const query of [phone, tablet]) query.addEventListener?.('change', () => apply())
  function apply() {
    const size = sizeNow()
    book.style.fontSize = size + 'px'
    $('#smaller').disabled = size === 15
    $('#larger').disabled = size === 30
    document.body.classList.toggle('bookDark', !!settings.dark)
    $('#night').setAttribute('aria-pressed', String(!!settings.dark))
    $('#night').textContent = settings.dark ? '☀' : '☾'
  }
  function resize(step) {
    const point = current()
    const top = point?.getBoundingClientRect().top
    settings.size = sizeNow() + step
    settings.sized = true
    apply()
    if (point) scrollBy(0, point.getBoundingClientRect().top - top)
    save()
  }
  $('#smaller').onclick = () => resize(-1)
  $('#larger').onclick = () => resize(1)
  $('#night').onclick = () => {
    settings.dark = !settings.dark
    apply()
    save()
  }
  apply()
  window.LuminaNovel = { settings, save, sizeNow, bookmark, apply, current, touch: () => phone.matches || tablet.matches }
})()
