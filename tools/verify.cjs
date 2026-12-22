// 외부 패키지 없이 실행한다. 입력 파일이나 브라우저의 저장 데이터는 수정하지 않는다.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { Script } = require('node:vm')
const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const files = fs.readdirSync(root).filter((name) => name.endsWith('.html'))
function check(source, ref) {
  if (/^(https?:|#|mailto:)/.test(ref)) return
  const [file] = ref.split(/[?#]/)
  const target = path.join(path.dirname(source), file)
  assert(fs.existsSync(path.join(root, target)), source + ' → ' + ref)
}
for (const name of files) {
  const html = read(name)
  assert(html.includes('data-section='), name)
  assert(html.includes('<header></header>') && html.includes('<footer'), name)
  assert.equal(html.match(/src="js\/site.js(?:[?][^"]*)?"/g)?.length, 1, name)
  for (const match of html.matchAll(/(?:src|href|data-video)="([^"]+)"/g))
    check(name, match[1])
  for (const match of html.matchAll(/data-clip="([^"]+)"/g))
    check(name, 'videos/' + match[1] + '.mp4')
  if (html.includes('js/board.js')) assert(html.includes('js/posts.js'), name)
}
for (const file of fs
  .readdirSync(path.join(root, 'css'))
  .filter((f) => f.endsWith('.css'))) {
  const name = 'css/' + file
  for (const m of read(name).matchAll(/url\(['"]?([^'")]+)['"]?\)/g))
    check(name, m[1])
}
for (const file of fs
  .readdirSync(path.join(root, 'js'))
  .filter((f) => f.endsWith('.js'))) {
  const name = 'js/' + file
  const source = read(name)
  new Script(source, { filename: name })
  for (const m of source.matchAll(
    /['"]((?:assets|videos)\/[^'"]+\.(?:webp|jpg|mp4)|[a-z0-9-]+\.html)['"]/g,
  ))
    check('index.html', m[1])
}
console.log(
  '검사 완료 · HTML ' + files.length + '개, 정적 경로와 JavaScript 문법',
)
