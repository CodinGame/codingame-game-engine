import { Entity } from './Entity.js'
import { ErrorLog } from '../core/ErrorLog.js'
import { MissingBitmapFontError } from './errors/MissingBitmapFontError.js'
import { TextureBasedEntity } from './TextureBasedEntity.js'
import { ellipsis } from './textUtils.js'

/* global PIXI */

export class BitmapText extends Entity {
  constructor () {
    super()
    Object.assign(this.defaultState, {
      text: '',
      textAlign: 'left',
      fontSize: 26,
      fontFamily: null,
      anchorX: TextureBasedEntity.defaultAnchor(),
      anchorY: TextureBasedEntity.defaultAnchor(),
      blendMode: 'normal',
      tint: 0xFFFFFF,
      maxWidth: 0
    })
    this.missingFonts = {}
  }

  initDisplay () {
    super.initDisplay()
    this.graphics = new PIXI.Container()
  }

  updateDisplay (state, changed, globalData) {
    super.updateDisplay(state, changed, globalData)
    if (state.fontFamily !== null) {
      if (PIXI.Cache.has(state.fontFamily + '-bitmap')) {
        if (this.graphics.children.length === 0) {
          this.displayed = new PIXI.BitmapText({
            text: '',
            style: {
              fontSize: state.fontSize || 1,
              fontFamily: state.fontFamily,
              align: state.textAlign
            }
          })
          this.graphics.addChild(this.displayed)
        } else {
          if (changed.fontFamily) {
            this.displayed.style.fontFamily = state.fontFamily
          }
          if (changed.fontSize) {
            this.displayed.style.fontSize = state.fontSize || 1
          }
        }
        this.displayed.anchor.set(state.anchorX, state.anchorY)
        const font = PIXI.Cache.get(state.fontFamily + '-bitmap')
        this.displayed.pivot.y = (1 - state.anchorY) * font.baseLineOffset * (state.fontSize || 1) / font.baseMeasurementFontSize
        this.displayed.blendMode = state.blendMode
        this.displayed.tint = state.tint
        if (changed.textAlign) {
          this.displayed.style.align = state.textAlign
        }

        if (changed.text || changed.maxWidth || changed.fontSize ||
            changed.fontFamily) {
          this.displayed.text = state.text
          if (state.maxWidth) {
            ellipsis(this.displayed, state.maxWidth)
          }
        }
      } else {
        if (!this.missingFonts[state.fontFamily]) {
          this.missingFonts[state.fontFamily] = true
          ErrorLog.push(new MissingBitmapFontError(state.fontFamily))
        }
        this.graphics.removeChildren()
      }
    } else {
      this.graphics.removeChildren()
    }
  }
}
