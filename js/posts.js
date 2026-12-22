// 게시글은 이 브라우저에서만 관리한다.
Lumina.posts = (() => {
  const news = []
  // 기존 저장 형식 [분류, 제목, 본문, 밀리초 ID, 선택 이미지]를 유지한다.
  const key = 'lumina.posts.v1'
  // 로컬 사이트 정리 이전의 게시물만 한 번 비운다. 팬아트와 이후 글은 보존한다.
  if (['localhost:8001', '127.0.0.1:8001'].includes(location.host)) {
    const cleared = 'lumina.community.cleared.20261220'
    try {
      if (!localStorage.getItem(cleared)) {
        const old = JSON.parse(localStorage.getItem(key) || '[]')
        if (Array.isArray(old)) {
          const kept = old.filter(
            (row) =>
              !Array.isArray(row) ||
              row[0] === '팬아트' ||
              row[3] > 1797764091000,
          )
          if (kept.length !== old.length)
            localStorage.setItem(key, JSON.stringify(kept))
          localStorage.setItem(cleared, 'done')
        }
      }
    } catch (error) {
      console.warn('기존 게시글 정리를 완료하지 못했습니다.', error)
    }
  }
  function readPosts() {
    try {
      const value = JSON.parse(localStorage.getItem(key))
      return Array.isArray(value)
        ? value.filter(
            (row) =>
              Array.isArray(row) &&
              row.length >= 4 &&
              row.slice(0, 3).every((x) => typeof x === 'string'),
          )
        : []
    } catch {
      return []
    }
  }
  function posts(kind) {
    if (kind === 'news')
      return news.map((p, i) => ({
        ...p,
        pinned: p.category === '공지',
        num: news.length - i,
      }))
    const mine = readPosts()
      .filter((p) => (p[0] === '팬아트') === (kind === 'fanart'))
      .map(([category, title, body, id, image]) => ({
        id: String(id),
        category,
        title,
        body,
        image,
        author: '나',
        mine: true,
        date: new Date(id).toLocaleDateString('sv-SE').replaceAll('-', '.'),
      }))
    if (kind === 'fanart') return mine
    return mine.map((p, i) => ({ ...p, num: mine.length - i }))
  }

  function save(post) {
    localStorage.setItem(key, JSON.stringify([post, ...readPosts()]))
  }
  function remove(id) {
    localStorage.setItem(
      key,
      JSON.stringify(readPosts().filter((post) => String(post[3]) !== id)),
    )
  }
  return { key, list: posts, save, remove }
})()
