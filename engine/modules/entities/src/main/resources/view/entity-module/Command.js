import { PROPERTIES } from './properties.js'
import { EntityFactory } from './EntityFactory.js'
import * as transitions from '../core/transitions.js'
import { assets } from '../assets.js'
import { setCachedTexture, resolveUrl } from '../core/rendering.js'

/* global PIXI */

const PROPERTY_KEY_MAP = {
  r: 'rotation',
  R: 'radius',
  X: 'x2',
  Y: 'y2',
  w: 'width',
  h: 'height',
  t: 'tint',
  f: 'fillColor',
  F: 'fillAlpha',
  c: 'lineColor',
  W: 'lineWidth',
  A: 'lineAlpha',
  a: 'alpha',
  i: 'image',
  S: 'strokeThickness',
  sc: 'strokeColor',
  ff: 'fontFamily',
  s: 'fontSize',
  fw: 'fontWeight',
  T: 'text',
  ta: 'textAlign',
  ch: 'children',
  sx: 'scaleX',
  sy: 'scaleY',
  ax: 'anchorX',
  ay: 'anchorY',
  kx: 'skewX',
  ky: 'skewY',
  v: 'visible',
  z: 'zIndex',
  b: 'blendMode',
  I: 'images',
  IR: 'imageRange',
  rs: 'restarted',
  p: 'playing',
  l: 'loop',
  d: 'duration',
  bw: 'baseWidth',
  bh: 'baseHeight',
  ps: 'points',
  tx: 'tileX',
  ty: 'tileY',
  tsx: 'tileScaleX',
  tsy: 'tileScaleY',
  sm: 'scaleMode'
}

export class CreateCommand {
  constructor (args, globalData) {
    this.id = ++globalData.instanceCount
    this.type = args[0]
  }

  apply (entities) {
    const entity = EntityFactory.create(this.type)
    entity.id = this.id
    entities.set(this.id, entity)
  }
}

export class CreateCommands {
  constructor (args, globalData) {
    this.commands = []
    this.id = ++globalData.instanceCount
    this.type = args[0]
  }

  apply (entities, frameInfo) {
    this.commands.forEach(command => command.apply(entities, frameInfo.number, frameInfo))
  }
}

const spriteSheetSplits = new Map()

export class LoadCommand {
  constructor ([assetName, sourceImage, imageWidth, imageHeight, origRow, origCol, imageCount, imagesPerRow], globalData) {
    this.key = JSON.stringify([assetName, sourceImage, imageWidth, imageHeight, origRow, origCol, imageCount, imagesPerRow])
    this.assetName = assetName
    this.sourceImage = sourceImage
    this.imageWidth = imageWidth
    this.imageHeight = imageHeight
    this.origRow = origRow
    this.origCol = origCol
    this.imageCount = imageCount
    this.imagesPerRow = imagesPerRow
  }

  frameName (index) {
    return this.imageCount > 1 ? (this.assetName + index) : this.assetName
  }

  apply () {
    const split = spriteSheetSplits.get(this.assetName)
    if (split && split.key === this.key) {
      return split.promise
    }
    const newSplit = { key: this.key }
    newSplit.promise = this.generate().then(textures => {
      if (spriteSheetSplits.get(this.assetName) === newSplit) {
        for (const frameName in textures) {
          setCachedTexture(frameName, textures[frameName])
        }
      }
      newSplit.promise = null
    }).catch(error => console.warn(error))
    spriteSheetSplits.set(this.assetName, newSplit)
    return newSplit.promise
  }

  generate () {
    return PIXI.Assets.load(resolveUrl(assets.baseUrl, assets.images[this.sourceImage])).then(texture => {
      const imageWidth = this.imageWidth === '0' ? texture.width : +this.imageWidth
      const imageHeight = this.imageHeight === '0' ? texture.height : +this.imageHeight
      const _imagesPerRow = this.imagesPerRow > 0 ? this.imagesPerRow : this.imageCount
      const data = {
        frames: {},
        meta: {}
      }
      for (let i = 0; i < this.imageCount; i++) {
        data.frames[this.frameName(i)] = {
          frame: {
            x: imageWidth * this.origCol + (i % _imagesPerRow) * imageWidth,
            y: imageHeight * this.origRow + Math.floor(i / _imagesPerRow) * imageHeight,
            w: imageWidth,
            h: imageHeight
          },
          sourceSize: {
            w: imageWidth,
            h: imageHeight
          },
          rotated: false,
          trimmed: false
        }
      }
      const spritesheet = new PIXI.Spritesheet(texture, data)
      return spritesheet.parse()
    })
  }
}

export class PropertiesCommand {
  static get curves () {
    return {
      // '/': (a => a), this will be used by default
      '_': a => a < 1 ? 0 : 1,
      '∫': transitions.ease,
      '🙖': transitions.easeIn,
      '🙒': transitions.easeOut,
      '~': transitions.elastic,
      'Γ': a => 1
    }
  }

  constructor (args, globalData, frameInfo) {
    this.id = +args[0]
    this.t = +args[1]
    this.params = {}
    this.curve = {}
    let idx = 2
    while (idx < args.length) {
      const key = PROPERTY_KEY_MAP[args[idx]] || args[idx]
      const opts = (PROPERTIES[key] || PROPERTIES.default)
      let value = opts.type(args[idx + 1])
      if (typeof opts.convert === 'function') {
        value = opts.convert(value, globalData, frameInfo, this.t)
      }
      const method = PropertiesCommand.curves[args[idx + 2]]

      this.params[key] = value
      idx += 2

      if (method) {
        this.curve[key] = method
        idx += 1
      }
    }
  }

  apply (entities, frameInfo) {
    const entity = entities.get(this.id)
    entity.addState(this.t, { values: this.params, curve: this.curve }, frameInfo.number, frameInfo)
    entity.stateAdded = true
  }
}
