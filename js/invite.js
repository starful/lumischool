// 홈페이지 체험은 게임의 보유 카드나 저장 기록을 변경하지 않는다.
;(() => {
  function choices(group, buttons, panels) {
    const options = group.querySelectorAll(buttons)
    const views = group.querySelectorAll(panels)
    options.forEach(
      (option, i) =>
        (option.onclick = () => {
          options.forEach((button, n) => button.setAttribute('aria-pressed', i === n))
          views.forEach((panel, n) => (panel.hidden = i !== n))
        }),
    )
  }
  document.querySelectorAll('.tour').forEach((group) => choices(group, '.switches button', 'article'))
  document.querySelectorAll('.friends').forEach((group) => choices(group, '[data-friend]', '.scene'))
  function describe(card) {
    const flipped = card.getAttribute('aria-pressed') === 'true'
    const text = (flipped ? card.lastElementChild : card.firstElementChild).innerText
    card.setAttribute('aria-label', flipped ? text : text + SchoolLanguage.choose(' · Flip card','・めくる','·翻牌',' 카드 뒤집기'))
  }
  document.addEventListener('lumina:language', () => document.querySelectorAll('.collect').forEach(describe))
  document.querySelectorAll('.collect').forEach(
    (card) =>
      (card.onclick = () => {
        const flipped = card.getAttribute('aria-pressed') !== 'true'
        card.setAttribute('aria-pressed', flipped)
        describe(card)
      }),
  )
  const messages = [
    '상성 우위! 물은 불에 강해요. 상대가 자연을 내면 조심하세요.',
    '같은 불 계열이에요. 불에 강한 다른 계열을 골라 보세요.',
    '불은 자연에 강해요. 불을 끌 수 있는 계열로 다시 도전해 보세요.',
  ]
  const cards = document.querySelectorAll('.duel button')
  let picked = -1
  function updateDuel() {
    if (picked >= 0) document.querySelector('.duel p').textContent = SchoolLanguage.t(messages[picked])
  }
  document.addEventListener('lumina:language', updateDuel)
  cards.forEach(
    (card, i) =>
      (card.onclick = () => {
        cards.forEach((b) => b.setAttribute('aria-pressed', b === card))
        picked = i
        updateDuel()
      }),
  )
})()
