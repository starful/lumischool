// 고정된 공개용 예시만 사용한다. 게임의 뽑기 결과나 저장 데이터와 연결하지 않는다.
;(() => {
  const cards = [...document.querySelectorAll('.sample div button')]
  const count = document.querySelector('.sample output')
  const all = document.querySelector('.sample .btn')
  function reveal(button, open) {
    button.firstElementChild.hidden = open
    button.lastElementChild.hidden = !open
    button.disabled = open
    if (open) button.setAttribute('aria-label', button.lastElementChild.textContent)
    else button.setAttribute('aria-label', SchoolLanguage.t(cards.indexOf(button) + 1 + '번째 카드 열기'))
  }
  function refresh() {
    const n = cards.filter((c) => c.disabled).length
    count.textContent = n + ' / ' + cards.length
    all.textContent = SchoolLanguage.t(n === cards.length ? '다시 덮기' : '한 번에 열기')
  }
  cards.forEach(
    (c) =>
      (c.onclick = () => {
        reveal(c, true)
        refresh()
      }),
  )
  all.onclick = () => {
    const open = cards.some((c) => !c.disabled)
    cards.forEach((c) => reveal(c, open))
    refresh()
  }
  // game/js/data.js ECON.enhance와 dustBoost 기준. 누적 응원은 제외한다.
  const stages = [
    [1, 100, 100, 20],
    [1, 200, 90, 40],
    [2, 300, 80, 80],
    [3, 800, 60, 160],
    [5, 2000, 5, 400],
  ]
  const stage = document.querySelector('#stage'),
    boost = document.querySelector('#boost')
  function update() {
    const [extra, gold, chance, cost] = stages[stage.selectedIndex]
    const times = boost.selectedIndex
    const { t, choose } = SchoolLanguage
    const total = gold.toLocaleString(document.documentElement.lang)
    const dust = cost * times
    const details = choose(
      `Extra cards: ${extra} · Gold: ${total} · Dust: ${dust}`,
      `予備${extra}枚 · ${total}ゴールド · 粉${dust}個`,
      `备用卡${extra}张 · ${total}金币 · 粉尘${dust}个`,
      `여분 ${extra}장 · ${total}골드 · 가루 ${dust}개`,
    )
    const rate = Lumina.element('strong', Math.min(100, chance + times * 10) + '%')
    document.querySelector('.lab output').replaceChildren(t('성공률') + ' ', rate, details)
  }
  document.addEventListener('lumina:language', () => {
    cards.forEach(card => reveal(card, card.disabled))
    refresh()
    update()
  })
  stage.onchange = boost.onchange = update
  update()
})()

// 긴 소개 페이지에서 목차 바로 아래에 도착한 단원을 표시한다.
;(() => {
  const bar = document.querySelector('.mapbar')
  const links = [...bar.querySelectorAll('a')]
  const sections = links.map((a) => document.querySelector(a.hash))
  let current
  function mark() {
    const head = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--head')) || 0
    const line = head + bar.offsetHeight + 32
    const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2
    const active = bottom
      ? links.length - 1
      : sections.reduce(
          (last, section, i) => (section.getBoundingClientRect().top <= line ? i : last),
          -1,
        )
    if (active === current) return
    current = active
    links.forEach((a, i) =>
      i === active ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'),
    )
    // 목차가 옆으로 밀리는 화면에서는 현재 단원을 가운데로 가져온다.
    if (bar.scrollWidth > bar.clientWidth) {
      const a = links[Math.max(0, active)]
      bar.scrollTo({ left: active < 0 ? 0 : a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' })
    }
  }
  window.addEventListener('scroll', mark, { passive: true })
  window.addEventListener('resize', mark)
  window.addEventListener('load', mark)
  mark()
})()
