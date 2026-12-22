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
    const point = current()
    if (!point) return
    picker.value = point.closest('section').id
    if (point.id === settings.position) return
    settings.position = point.id
    bookmark(point.id)
    save()
  }
  let timer
  addEventListener('scroll', () => {
    clearTimeout(timer)
    timer = setTimeout(remember, 160)
  }, {passive:true})
  addEventListener('pagehide', remember)
  addEventListener('pageshow', remember)

  function apply() {
    const size = Math.min(30, Math.max(15, Number(settings.size) || 19))
    settings.size = size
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
    settings.size += step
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
})()
