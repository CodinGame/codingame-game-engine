import { Shape } from './Shape.js'

export class Rectangle extends Shape {
  static defaultSideLength () {
    return 100
  }

  constructor () {
    super()
    Object.assign(this.defaultState, {
      width: Rectangle.defaultSideLength(),
      height: Rectangle.defaultSideLength()
    })
  }

  initDisplay () {
    super.initDisplay()
    this.graphics.rect(0, 0, this.defaultState.width, this.defaultState.height)
    this.fillAndStroke(this.defaultState)
  }

  updateDisplay (state, changed, globalData) {
    super.updateDisplay(state, changed, globalData)
    if (changed.lineWidth ||
      changed.lineColor ||
      changed.width ||
      changed.height ||
      changed.lineAlpha ||
      changed.fillColor) {
      this.graphics.clear()
      this.graphics.rect(0, 0, state.width * globalData.toWorldUnits, state.height * globalData.toWorldUnits)
      this.fillAndStroke(state)
    }
  }
}
