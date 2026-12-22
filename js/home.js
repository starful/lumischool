// 표지 선택은 홈페이지에서만 사용한다. 게임의 시작 보상이나 저장 기록은 바꾸지 않는다.
;(() => {
  const buttons = document.querySelectorAll('.pick button')
  const pictures = document.querySelectorAll('.painting>img')
  const captions = document.querySelectorAll('.caption a')
  buttons.forEach((button, i) =>
    button.addEventListener('click', () => {
      buttons.forEach((choice, n) => {
        choice.setAttribute('aria-pressed', n === i)
        pictures[n].hidden = captions[n].hidden = n !== i
      })
    }),
  )
})()
