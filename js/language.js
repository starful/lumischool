// Translate only site copy. IDs, URLs, stored categories and user writing remain unchanged.
window.SchoolLanguage = (() => {
  const languages = ['en', 'ja', 'zh-CN', 'ko']
  const key = 'lumina-language'
  const sources = new WeakMap()
  const originalTitle = document.title
  let postTitle
  function preferred() {
    try {
      const saved = localStorage.getItem(key)
      if (languages.includes(saved)) return saved
    } catch {}
    const code = navigator.language.split('-')[0]
    return code === 'zh' ? 'zh-CN' : languages.includes(code) ? code : 'en'
  }
  let language = preferred()
  document.documentElement.lang = language
  function choose(en, ja, zh, ko) {
    return [en, ja, zh, ko][languages.indexOf(language)]
  }
  function t(text) {
    const id = text.trim().replace(/\s+/g, ' ')
    if (language === 'ko' || !Object.hasOwn(LuminaCopy, id)) return text
    return text.replace(text.trim(), () => LuminaCopy[id][languages.indexOf(language)])
  }
  function update(node, attribute) {
    const value = attribute ? node.getAttribute(attribute) : node.data
    if (!value) return
    const record = sources.get(node) || {}
    const saved = record[attribute]
    const source = saved?.last === value ? saved.source : value
    if (!/[가-힣]/.test(source)) return
    const last = t(source)
    record[attribute] = { source, last }
    sources.set(node, record)
    if (last === value) return
    if (attribute) node.setAttribute(attribute, last)
    else node.data = last
  }
  function translate(root) {
    if (root.nodeType === Node.TEXT_NODE) return update(root)
    if (root.nodeType !== Node.ELEMENT_NODE || root.matches('script,style,template,textarea,[translate=no]')) return
    if (root.hasAttribute('data-post-count')) {
      const n = root.dataset.postCount
      root.textContent = n + choose(n === '1' ? ' post' : ' posts', '件', '篇', '건')
      return
    }
    for (const attr of ['alt', 'aria-label', 'title', 'placeholder', 'data-title', 'content']) {
      if (root.hasAttribute(attr)) update(root, attr)
    }
    for (const child of root.childNodes) translate(child)
  }
  function title() {
    document.title = postTitle ? postTitle.text + ' · ' + t(postTitle.section) : t(originalTitle)
  }
  function setPostTitle(text, section) {
    postTitle = { text, section }
    title()
  }
  function apply(next) {
    if (!languages.includes(next)) return
    language = next
    document.documentElement.lang = language
    document.querySelector('#siteLanguage').value = language
    translate(document.body)
    const meta = document.querySelector('meta[name=description]')
    if (meta) translate(meta)
    title()
    document.dispatchEvent(new Event('lumina:language'))
  }
  document.addEventListener('DOMContentLoaded', () => {
    const picker = document.querySelector('#siteLanguage')
    picker.addEventListener('change', () => {
      try { localStorage.setItem(key, picker.value) } catch {}
      apply(picker.value)
    })
    apply(language)
  })
  window.addEventListener('pageshow', e => {
    if (e.persisted) apply(preferred())
  })
  window.addEventListener('storage', e => {
    if (e.key === key && languages.includes(e.newValue)) apply(e.newValue)
  })
  return { t, choose, translate, setPostTitle }
})()
