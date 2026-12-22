// 공지와 업데이트는 정적 본문, 커뮤니티와 팬아트는 브라우저 저장 데이터를 사용한다.
;(() => {
  const { t, setPostTitle, translate } = SchoolLanguage
  function userCopy(node) {
    node.setAttribute('translate', 'no')
    return node
  }
  const { $, element, link, openDialog } = Lumina
  const { key, list: posts, save, remove: removePost } = Lumina.posts
  function tag(text) {
    const label = element('em', text)
    label.dataset.tag = text
    return label
  }
  function openEditor(topic) {
    const form = $('#editor').content.querySelector('form').cloneNode(true)
    const dialog = openDialog(form.querySelector('h2').textContent, form)
    if (['공략', '질문', '팬아트'].includes(topic)) form.querySelector('select').value = topic
    const category = form.querySelector('select')
    const attachment = form.querySelector('[type=file]')
    if (attachment)
      category.onchange = () => {
        const active = category.value === '팬아트'
        $('#upload').hidden = !active
        attachment.required = active
        attachment.disabled = !active
      }
    if (attachment) category.onchange()
    form.onsubmit = async (e) => {
      e.preventDefault()
      const post = ['select', 'input', 'textarea'].map((s) => form.querySelector(s).value.trim())
      if (!post[1] || (post[0] !== '팬아트' && !post[2])) return alert(t('제목과 내용을 입력해 주세요.'))
      post.push(Date.now())
      if (post[0] === '팬아트') {
        const file = attachment.files[0]
        if (
          !file ||
          file.size > 500000 ||
          !['image/png', 'image/webp', 'image/jpeg'].includes(file.type)
        ) {
          return alert(t('500KB 이하의 PNG, JPEG 또는 WebP 그림을 선택해 주세요.'))
        }
        const reader = new FileReader()
        try {
          const src = await new Promise((resolve, reject) => {
            reader.onload = () => resolve(reader.result)
            reader.onerror = reject
            reader.readAsDataURL(file)
          })
          const preview = new Image()
          preview.src = src
          await preview.decode()
          if (!dialog.open || !form.isConnected) return
          post.push(src)
        } catch {
          return alert(t('그림을 읽을 수 없어요.'))
        }
      }
      try {
        save(post)
      } catch {
        return alert(t('브라우저 저장 공간을 확인해 주세요.'))
      }
      dialog.close()
      location.assign((post[0] === '팬아트' ? 'fanart' : 'community') + '.html?post=' + post[3])
    }
  }
  const root = $('[data-forum]')
  const limit = 10
  // 링크에 검색어·분류·페이지를 보존해 상세 글에서도 같은 목록을 보여 준다.
  function url(kind, post, filter = {}) {
    const params = new URLSearchParams()
    if (filter.cat && filter.cat !== '전체') params.set('cat', filter.cat)
    if (filter.q) params.set('q', filter.q)
    if (filter.page > 1) params.set('page', filter.page)
    if (post && kind === 'community') params.set('post', post.id)
    const file = kind === 'news' && post ? post.id : kind + '.html'
    return file + (params.size ? '?' + params : '')
  }
  function table(kind, list, state = {}, selected) {
    const t = element('table', '')
    t.className = 'postTable'
    t.setAttribute('aria-label', kind === 'news' ? '새소식 게시글' : '커뮤니티 게시글')
    const head = t.createTHead().insertRow()
    for (const title of ['번호', '분류', '제목', '작성자', '작성일', '조회수']) {
      const cell = element('th', title)
      cell.scope = 'col'
      if (title === '조회수') cell.title = '현재 조회수를 집계하지 않습니다.'
      head.append(cell)
    }
    const body = t.createTBody()
    for (const p of list) {
      const tr = body.insertRow()
      if (p.pinned) tr.classList.add('pinned')
      const current = p.id === selected
      if (current) tr.classList.add('current')
      tr.insertCell().textContent = current ? '현재' : p.pinned ? '고정' : p.num
      tr.insertCell().append(tag(p.category))
      const a = userCopy(link(p.title, url(kind, p, state)))
      if (current) a.setAttribute('aria-current', 'page')
      tr.insertCell().append(a)
      tr.insertCell().textContent = p.author
      tr.insertCell().textContent = p.date
      tr.insertCell().textContent = '—'
    }
    return t
  }
  function previews() {
    document.querySelectorAll('[data-preview]').forEach((el) => {
      const kind = el.dataset.preview
      const rows = posts(kind).slice(0, 5)
      el.replaceChildren(
        rows.length ? table(kind, rows) : element('p', '아직 등록된 새소식이 없습니다.'),
      )
    })
  }
  function communityPost(post) {
    const article = element('article', '')
    const title = userCopy(element('h2', post.title))
    title.className = 'subject'
    const meta = element('div', post.author)
    meta.className = 'byline'
    meta.append(element('span', '작성일'), element('time', post.date))
    const body = element('div', '')
    body.className = 'copytext userText'
    body.append(userCopy(element('p', post.body)))
    if (/^data:image\/(jpeg|png|webp);base64,/.test(post.image || '')) {
      const img = new Image()
      img.src = post.image
      img.alt = post.title
      body.append(userCopy(img))
    }
    if (post.mine) {
      const remove = element('button', '내 글 삭제')
      remove.onclick = () => {
        if (!confirm(t('이 글을 삭제할까요?'))) return
        try {
          removePost(post.id)
          location.assign(post.category === '팬아트' ? 'fanart.html' : 'community.html')
        } catch {
          alert(t('글을 삭제하지 못했습니다. 브라우저 저장 설정을 확인해 주세요.'))
        }
      }
      body.append(remove)
    }
    article.append(tag(post.category), title, meta, body)
    return article
  }
  // 팬아트는 커뮤니티 글과 저장 공간을 공유하되 별도의 갤러리로 표시한다.
  function renderGallery() {
    $('#addArt').onclick = () => openEditor('팬아트')
    const id = new URLSearchParams(location.search).get('post')
    const list = posts('fanart')
    const selected = list.find((p) => p.id === id)
    const reading = $('#reading')
    reading.replaceChildren()
    if (selected) {
      reading.append(communityPost(selected), link('← 작품 목록', 'fanart.html'))
      setPostTitle(selected.title, '팬아트')
    } else if (id) reading.append(element('p', '이 브라우저에 저장된 작품을 찾을 수 없습니다.'))
    const gallery = $('#gallery')
    gallery.replaceChildren()
    if (!list.length) {
      const blank = element('div', '')
      blank.className = 'firstArt'
      const img = new Image()
      img.src = 'assets/mungge.webp'
      img.alt = ''
      blank.append(
        img,
        element('h2', '아직 등록한 그림이 없어요'),
        element('p', '첫 작품으로 어떤 정령을 그려 볼까요?'),
      )
      gallery.append(blank)
    }
    for (const p of list) {
      const card = link('', 'fanart.html?post=' + encodeURIComponent(p.id))
      if (/^data:image\/(jpeg|png|webp);base64,/.test(p.image || '')) {
        const img = new Image()
        img.src = p.image
        img.alt = ''
        card.append(img)
      }
      card.append(userCopy(element('strong', p.title)), element('small', p.date))
      gallery.append(card)
    }
  }

  function render() {
    buildBoard()
    translate(document.querySelector('main'))
  }
  function buildBoard() {
    if ($('[data-gallery]')) return renderGallery()
    if (root?.dataset.forum === 'community') {
      const params = new URLSearchParams(location.search)
      const id = params.get('post')
      if (params.get('cat') === '팬아트' || (id && posts('fanart').some((p) => p.id === id))) {
        location.replace('fanart.html' + (id ? '?post=' + encodeURIComponent(id) : ''))
        return
      }
    }
    if (!root) {
      previews()
      return
    }
    const kind = root.dataset.forum
    const community = kind === 'community'
    const file = kind + '.html'
    const params = new URLSearchParams(location.search)
    const cats = community ? ['전체', '공략', '질문', '자유'] : ['전체', '공지', '업데이트']
    const requested = params.get('cat') || { '#notice': '공지', '#updates': '업데이트' }[location.hash]
    const cat = cats.includes(requested) ? requested : '전체'
    const q = (params.get('q') || '').trim()
    const list = posts(kind)
    const matches = list.filter(
      (p) =>
        (cat === '전체' || p.category === cat) &&
        [p.title, p.body].some((s) => s.toLowerCase().includes(q.toLowerCase())),
    )
    const id = community ? params.get('post') : location.pathname.split('/').pop()
    const selected = list.find((p) => p.id === id)
    const index = matches.findIndex((p) => p.id === id)
    const total = Math.max(1, Math.ceil(matches.length / limit))
    const page =
      index >= 0
        ? Math.floor(index / limit) + 1
        : Math.min(total, Math.max(1, parseInt(params.get('page'), 10) || 1))
    const state = { cat, q, page }
    renderTabs(kind, cats, state)
    renderArticle({ kind, community, id, selected, index, matches, state })
    renderList({ kind, community, file, id, matches, total, state })
    if (community && params.has('write')) {
      history.replaceState(null, '', file)
      openEditor(cat)
    }
  }
  render()
  window.addEventListener('hashchange', render)
  window.addEventListener('storage', (e) => {
    if (e.key === key) render()
  })
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) render()
  })

  function renderTabs(kind, cats, { cat, q }) {
    const tabs = $('.forumTabs')
    tabs.replaceChildren()
    for (const c of cats) {
      const a = link(c, url(kind, null, { cat: c, q }))
      if (c === cat) a.setAttribute('aria-current', 'page')
      tabs.append(a)
    }
  }
  // 이전·다음 글은 현재 검색 결과의 순서를 따른다.
  function renderArticle({ kind, community, id, selected, index, matches, state }) {
    const reading = $('#reading')
    if (community) reading.replaceChildren()
    else reading.querySelectorAll('.adjacent,.backList').forEach((el) => el.remove())
    if (community && id && !selected)
      reading.append(element('p', '이 브라우저에서 해당 글을 찾을 수 없습니다.'))
    if (selected) {
      if (community) reading.append(communityPost(selected))
      const article = reading.querySelector('article')
      setPostTitle(selected.title, '루미나 정령학교')
      if (index >= 0)
        for (const delta of [-1, 1]) {
          const other = matches[index + delta]
          if (!other) continue
          const a = link('', url(kind, other, state))
          a.className = 'adjacent'
          a.append(
            element('span', delta < 0 ? '이전 글' : '다음 글'),
            userCopy(element('strong', other.title)),
            element('span', '→'),
          )
          article.append(a)
        }
      const back = element('div', '')
      back.className = 'backList'
      const a = link('목록으로', url(kind, null, state))
      a.className = 'btn'
      back.append(a)
      reading.append(back)
    }
  }
  function renderList({ kind, community, file, id, matches, total, state }) {
    const { cat, page, q } = state
    const listing = $('#listing')
    listing.replaceChildren()
    const tools = element('div', '')
    tools.className = 'listTools'
    const count = element('small', matches.length + '건')
    count.dataset.postCount = String(matches.length)
    tools.append(element('h2', '게시글 목록'), count)
    if (community) {
      const button = element('button', '＋ 글쓰기')
      button.className = 'btn'
      button.onclick = () => openEditor(cat)
      tools.append(button)
    }
    listing.append(tools)
    if (matches.length)
      listing.append(table(kind, matches.slice((page - 1) * limit, page * limit), state, id))
    else {
      const empty = element('p', q ? '검색 결과가 없습니다. ' : '아직 등록된 글이 없습니다. ')
      empty.className = 'emptyList'
      if (q || cat !== '전체') empty.append(link('전체 보기', file))
      listing.append(empty)
    }
    const pager = element('div', '')
    pager.className = 'pager'
    pager.setAttribute('aria-label', '페이지 선택')
    for (let n = 1; n <= total; n++) {
      const a = link(String(n), url(kind, null, { cat, q, page: n }))
      if (page === n) a.setAttribute('aria-current', 'page')
      pager.append(a)
    }
    const form = element('form', '')
    form.className = 'findPost'
    form.action = file
    if (cat !== '전체') {
      const field = document.createElement('input')
      field.type = 'hidden'
      field.name = 'cat'
      field.value = cat
      form.append(field)
    }
    const input = document.createElement('input')
    input.type = 'search'
    input.name = 'q'
    input.value = q
    input.placeholder = '제목과 내용 검색'
    input.setAttribute('aria-label', input.placeholder)
    const submit = element('button', '검색')
    submit.className = 'btn'
    form.append(input, submit)
    if (q) form.append(link('초기화', url(kind, null, { cat })))
    if (total > 1) listing.append(pager)
    listing.append(form)
    if (community) listing.append(element('small', '직접 쓴 글은 이 브라우저에만 저장됩니다.'))
  }
})()
