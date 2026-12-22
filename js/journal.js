// 배열 순서가 목록 및 이전·다음 글의 순서다. 홈은 앞의 세 편만 표시한다.
;(() => {
  const { $, element, link, page } = Lumina
  const articles = [
    {
      url: 'devnote-001.html',
      title: '카드를 모으는 즐거움, 그다음은 무엇일까?',
      image: 'videos/pack-opening.jpg',
      topic: '#001　·　게임의 탄생',
    },
    {
      url: 'devnote-002.html',
      title: '우리는 왜 정령을 선택했을까?',
      image: 'assets/story/mungge_01.webp',
      topic: '#002　·　세계관의 탄생',
    },
    {
      url: 'devnote-003.html',
      title: '왜 첫 번째 정령은 퐁이었을까?',
      image: 'assets/story/pong_01.webp',
      topic: '#003　·　주인공의 탄생',
    },
  ]
  const grid = $('.noteCards')
  if (grid) {
    const count = Number(grid.dataset.limit) || articles.length
    for (const { url, title, image, topic } of articles.slice(0, count)) {
      const a = link('', url)
      a.className = 'journalRow'
      a.dataset.category = 'devnotes'
      const cover = new Image()
      cover.src = image
      cover.alt = ''
      const text = element('div')
      text.append(element('em', '개발노트'), element('small', topic), element('strong', title))
      a.append(cover, text)
      grid.append(a)
    }
  }
  const footer = $('footer[data-journal]')
  if (footer) {
    const i = articles.findIndex((article) => article.url === page)
    if (i > 0) footer.append(link('← 이전 글', articles[i - 1].url))
    footer.append(link('개발노트 목록', 'devnotes.html'))
    if (i >= 0 && articles[i + 1]) footer.append(link('다음 글 →', articles[i + 1].url))
  }
})()
