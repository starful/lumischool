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
    dialog.addEventListener(
      'close',
      () => {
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
  document.querySelectorAll('[data-video]').forEach((button) => {
    button.onclick = () => playClip(button.dataset.title, button.dataset.video, !button.closest('.bio'))
  })
})()
