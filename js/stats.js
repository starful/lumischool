// 작은 먼지구름 레이드의 공개 정령만 포함한다. 축마다 세 정령 중 최댓값을 공통 반지름으로 사용한다.
;(() => {
  const axes = ['체력', '공격', '마력', '방어', '저항', '속도']
  const stats = {
    퐁: [100, 23, 27, 10, 12, 12],
    휘리: [82, 22, 17, 7, 10, 18],
    뭉게: [112, 13, 22, 18, 16, 9],
  }
  const maximum = axes.map((_, i) => Math.max(...Object.values(stats).map((row) => row[i])))
  function svgNode(tag, attrs) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag)
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value)
    return node
  }
  function point(i, r) {
    const a = (Math.PI * i) / 3
    return [160 + Math.sin(a) * r, 140 - Math.cos(a) * r]
  }
  const { t } = SchoolLanguage
  function draw(figure) {
    const name = figure.dataset.name
    const values = stats[name]
    const chart = svgNode('svg', {
      viewBox: '0 0 320 280',
      role: 'img',
      'aria-label': t(name) + ' ' + axes.map((a, i) => t(a) + ' ' + values[i]).join(', '),
    })
    const radii = values.map((v, i) => (90 * v) / maximum[i])
    const polygon = (r, cls) =>
      svgNode('polygon', { points: axes.map((_, i) => point(i, r[i]).join(',')).join(' '), class: cls })
    for (const size of [90, 72, 54, 36, 18])
      chart.append(
        polygon(
          axes.map(() => size),
          'ring',
        ),
      )
    axes.forEach((label, i) => {
      const [x, y] = point(i, 90)
      chart.append(svgNode('line', { x1: 160, y1: 140, x2: x, y2: y }))
      const [tx, ty] = point(i, 117)
      const title = svgNode('text', { x: tx, y: ty - 2 })
      title.textContent = t(label)
      const number = svgNode('text', { x: tx, y: ty + 16, class: 'number' })
      number.textContent = values[i]
      chart.append(title, number)
    })
    chart.append(polygon(radii, 'area'))
    radii.forEach((r, i) => {
      const [cx, cy] = point(i, r)
      chart.append(svgNode('circle', { cx, cy, r: 4 }))
    })
    figure.replaceChildren(chart)
  }
  document.addEventListener('lumina:language', () => document.querySelectorAll('.radar').forEach(draw))
  const select = document.querySelector('#statSort')
  if (!select) return
  const list = document.querySelector('.profiles')
  const cards = [...list.children]
  axes.forEach((label, i) => select.add(new Option(label + ' 높은 순', String(i))))
  select.onchange = () => {
    const i = select.value
    const score = (card) => stats[card.querySelector('.radar').dataset.name][i]
    list.append(...(i === '' ? cards : [...cards].sort((a, b) => score(b) - score(a))))
  }
})()
