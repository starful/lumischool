// 게임 소개와 정령 소개에서 동시에 두 영상의 소리가 재생되지 않도록 한다.
;(() => {
  const { $, element, openDialog } = Lumina
  function playClip(title, src, film) {
    $('.teaser video')?.pause()
    const video = document.createElement('video')
    video.controls = true
    video.playsInline = true
    const lang = document.documentElement.lang
    const localizedFilm = src === 'videos/school_teaser.mp4' || /^videos\/(hwiri|mungge)_storybook\.mp4$/.test(src)
    if (localizedFilm && ['en', 'ja', 'zh-CN'].includes(lang)) {
      video.src = src.replace('videos/', 'videos/' + lang + '/')
      video.addEventListener('error', () => {
        if (!video.isConnected) return
        video.src = src
        video.play().catch(() => {})
      }, { once: true })
    } else {
      video.src = src
    }
    video.setAttribute('aria-label', title)
    const dialog = $('dialog')
    dialog.classList.toggle('film', film)
    openDialog(title, ...(film ? [element('h2', title)] : []), video)
    // 영상을 보다가 휴대폰의 뒤로 가기나 빈 곳을 누르면 영상만 닫힌다.
    history.pushState({ film: true }, '')
    const back = () => dialog.close()
    const outside = (event) => {
      if (event.target === dialog) dialog.close()
    }
    addEventListener('popstate', back)
    dialog.addEventListener('click', outside)
    dialog.addEventListener(
      'close',
      () => {
        removeEventListener('popstate', back)
        dialog.removeEventListener('click', outside)
        if (history.state?.film) history.back()
        video.pause()
        video.removeAttribute('src')
        video.load()
        video.remove()
      },
      { once: true },
    )
    // 자동 재생이 제한된 환경에서도 기본 재생 버튼을 쓸 수 있다.
    video.play().catch(() => {})
  }
  document.querySelectorAll('[data-clip]').forEach((button) => {
    button.onclick = () =>
      playClip(
        button.closest('article').querySelector('h3').textContent,
        'videos/' + button.dataset.clip + '.mp4',
        true,
      )
  })
  // 설명 옆의 그림을 눌러도 영상이 열린다.
  document.querySelectorAll('.tour article').forEach((article) => {
    const button = article.querySelector('[data-video], [data-clip]')
    const image = article.querySelector(':scope > img')
    if (!button || !image) return
    image.style.cursor = 'pointer'
    image.addEventListener('click', () => button.click())
  })
  document.querySelectorAll('[data-video]').forEach((button) => {
    button.onclick = () => playClip(button.dataset.title, button.dataset.video, !button.closest('.bio'))
  })
})()
