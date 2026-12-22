import { Entity } from './Entity.js'

/* global PIXI */

export class Shape extends Entity {
  static defaultLineWidth () {
    return 0
  }

  static defaultFillColor () {
    return 0xffffff
  }

  static defaultLineColor () {
    return 0x0
  }

  static defaultLineAlpha () {
    return 1
  }

  static defaultFillAlpha () {
    return 1
  }

  constructor () {
    super()
    Object.assign(this.defaultState, {
      fillColor: Shape.defaultFillColor(),
      lineWidth: Shape.defaultLineWidth(),
      lineColor: Shape.defaultLineColor(),
      fillAlpha: Shape.defaultFillAlpha(),
      lineAlpha: Shape.defaultLineAlpha(),
      blendMode: 'normal'
    })
  }

  initDisplay () {
    super.initDisplay()
    this.graphics = new PIXI.Graphics()
  }

  fillAndStroke (state, lineAlpha = state.lineAlpha) {
    if (state.fillColor !== null) {
      this.graphics.fill({ color: state.fillColor, alpha: state.fillAlpha })
    }
    this.graphics.stroke({ width: state.lineWidth, color: state.lineColor, alpha: lineAlpha })
  }

  updateDisplay (state, changed, globalData) {
    super.updateDisplay(state, changed, globalData)
    this.graphics.blendMode = state.blendMode
  }
}
