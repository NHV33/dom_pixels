/** Based on coordinate system with top-left origin (-y == up; +y == down) */
const NEWS = {
  n: vec2d(0, -1),
  s: vec2d(0, 1),
  w: vec2d(-1, 0),
  e: vec2d(1, 0),
}

const DIR_NAMES = Object.keys(NEWS)

const DIR = {
  north: 'n', south: 's', west: 'w', east: 'e',
  up: 'n', down: 's', left: 'w', right: 'e',
}

function vec2d(x, y) {
  return {
    x: x,
    y: y,
    copy() { return vec2d(this.x, this.y) },
    str() { return `${this.x}|${this.y}` },
    add(newVec) { return vec2d(this.x + newVec.x, this.y + newVec.y) },
    sub(newVec) { return vec2d(this.x - newVec.x, this.y - newVec.y) },
    mul(newVec) { return vec2d(this.x * newVec.x, this.y * newVec.y) },
    div(newVec) { return vec2d(this.x / newVec.x, this.y / newVec.y) },
    abs() { return vec2d(Math.abs(this.x), Math.abs(this.y)) },
    snapToInt() { return vec2d(Math.floor(this.x), Math.floor(this.y)) },
    inRowWith(newVec) { return this.y === newVec.y },
    inColWith(newVec) { return this.x === newVec.x },
    equals(newVec) { return this.inColWith(newVec) && this.inRowWith(newVec) },
    // equalsSomeOf(vecList) { return vecList.some((vec) => this.equals(vec)) },
    // getAdjacentPos() { return DIR_NAMES.map((dirName) => this.add(NEWS[dirName])) },
    // isAdjacentTo(newVec) { return this.getAdjacentPos().some((pos) => pos.equals(newVec)) },
    // getAdjacentPosByDir() {
    //   return DIR_NAMES.reduce((acc, dirName) => {
    //     acc[dirName] = this.add(NEWS[dirName])
    //     return acc
    //   }, {})
    // },
    // isNorthOf(newVec) { return this.y < newVec.y },
    // isSouthOf(newVec) { return this.y > newVec.y },
    // isWestOf(newVec) { return this.x < newVec.x },
    // isEastOf(newVec) { return this.x > newVec.x },
    // is_Of(dirName, newVec, inclusive = false) {
    //   return {
    //     n: this.isNorthOf(newVec) || inclusive && this.inRowWith(newVec),
    //     s: this.isSouthOf(newVec) || inclusive && this.inRowWith(newVec),
    //     w: this.isWestOf(newVec) || inclusive && this.inColWith(newVec),
    //     e: this.isEastOf(newVec) || inclusive && this.inColWith(newVec),
    //   }[dirName]
    // },
    distanceFrom(newVec) {
      const absDist = this.sub(newVec).abs()
      return Math.sqrt(absDist.x ** 2 + absDist.y ** 2)
      // return Math.hypot(absDist.x, absDist.y)
    },
    // getNearest(vecList) {
    //   const positionsByDistance = vecList.map((pos) => { return { pos: pos, dist: pos.distanceFrom(this) } })
    //   positionsByDistance.sort((a, b) => a.dist - b.dist)
    //   return positionsByDistance[0].pos
    // },
    withinBounds(rect, inclusive = true) {
      return rect.vecInRect(this, inclusive)
    },    
    // rotate90Around(origin = vec2d(0, 0), spin = 'cw') {
    //   let newVec = this.sub(origin)
    //   if (spin === 'cw') newVec = vec2d(newVec.y * -1, newVec.x)
    //   if (spin === 'ccw') newVec = vec2d(newVec.y, newVec.x  * -1)
    //   return newVec.add(origin)
    // },
  }
}

function rect2d(posVec, sizeVec) {
  return {
    pos: posVec,
    size: sizeVec,
    getTop() { return this.pos.y },
    getBottom() { return this.pos.y + this.size.y },
    getLeft() { return this.pos.x },
    getRight() { return this.pos.x + this.size.x },
    getMidX() { return this.pos.x + (this.size.x / 2) },
    getMidY() { return this.pos.y + (this.size.y / 2) },
    getSnapPoints() {
      return {
        n: vec2d(this.getMidX(), this.getTop()),
        s: vec2d(this.getMidX(), this.getBottom()),
        w: vec2d(this.getLeft(), this.getMidY()),
        e: vec2d(this.getRight(), this.getMidY()),
        nw: vec2d(this.getLeft(), this.getTop()),
        ne: vec2d(this.getRight(), this.getTop()),
        sw: vec2d(this.getLeft(), this.getBottom()),
        se: vec2d(this.getRight(), this.getBottom()),
        center: vec2d(this.getMidX(), this.getMidY()),
      }
    },
    vecInRect(newVec, inclusive = true) {
      return DIR_NAMES.every((dirName) => {
        return this.getSnapPoints()[dirName].is_Of(dirName, newVec, inclusive)
      })
    },
  }
}

const BLOCK_SIZE = 42

const winX = () => window.innerWidth
const winY = () => window.innerHeight

function windowRect2d() {
  return rect2d(
    vec2d(0, 0),
    vec2d(
      Math.floor(winX() / BLOCK_SIZE),
      Math.floor(winY() / BLOCK_SIZE)
    )
  )
}

function getAbsPos(blockIncrements, cssNum = null, cssUnit = null) {
  cssNum = cssNum ?? BLOCK_SIZE
  cssUnit = cssUnit ?? 'px'
  return `${blockIncrements * cssNum}${cssUnit}`
}

let CURRENT_ID = 0
function getUid() {
  const newId = CURRENT_ID
  CURRENT_ID += 1
  return newId
}

function spawnBlock(posVec, bgColor) {
  const newUid = getUid()
  return {
    uid: newUid,
    pos: posVec ?? vec2d(0, 0),
    dom: newElement({
      uid: newUid,
      style: {
        position: 'absolute',
        left: getAbsPos(posVec.x),
        top: getAbsPos(posVec.y),
        width: `${BLOCK_SIZE}px`,
        height: `${BLOCK_SIZE}px`,
        backgroundColor: bgColor ?? 'transparent',
      },
    }),
    remove() {
      const domNodes = document.querySelectorAll(`[uid^="${this.uid}"]`)
      domNodes.forEach((node) => { node.remove() })
      BLOCKS = BLOCKS.filter((block) => { return block.uid !== this.uid })
    },
  }
}

function updateBlocks() {
  BLOCKS.forEach((block) => {
    const dist = block.pos.distanceFrom(HOVERED_BLOCK)
    // block.dom.style.backgroundColor = `hsl(${dist * 33} 50% 50%)`
    block.dom.style.backgroundColor = `hsl(calc(${dist} * 33) 50% 50%)`
    // block.dom.style.backgroundColor = `red`
    block.dom.style.transform = ''
    // block.dom.style.transform = `scale(${1 / (dist / 10 + 1.2)})`
    if (dist < 10) {
      // block.dom.style.transform = `scale(calc(1 - (0.033 * ${dist} + 0.33)))`
    }
  })
}

let MOUSE_POS = vec2d(0, 0)
let HOVERED_BLOCK = vec2d(0, 0)
document.addEventListener('mousemove', (e) => {
  MOUSE_POS = vec2d(e.clientX, e.clientY)
  const prevHovered = HOVERED_BLOCK
  HOVERED_BLOCK = vec2d(e.clientX / BLOCK_SIZE, e.clientY / BLOCK_SIZE).snapToInt()

  if (!HOVERED_BLOCK.equals(prevHovered)) {
    console.log('new block')
    updateBlocks()
  }
})

let BLOCKS = []

function clearBlocks() {
  BLOCKS.forEach((block) => block.remove())
}

function drawBlocks() {
  clearBlocks()
  for (let iX = 0; iX < windowRect2d().size.x + 1; iX++) {
    for (let iY = 0; iY < windowRect2d().size.y + 1; iY++) {
      const newPos = vec2d(iX, iY)
      BLOCKS.push(spawnBlock(newPos))
    }
  }
}

drawBlocks()
updateBlocks()