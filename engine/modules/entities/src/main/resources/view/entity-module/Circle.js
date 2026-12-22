import { Shape } from './Shape.js'

export class Circle extends Shape {
  static defaultRadius () {
    return 100
  }

  constructor () {
    super()
    this.defaultState.radius = Circle.defaultRadius()
  }

  initDisplay () {
    super.initDisplay()
    this.graphics.circle(0, 0, this.defaultState.radius)
    this.fillAndStroke(this.defaultState)
  }

  updateDisplay (state, changed, globalData) {
    super.updateDisplay(state, changed, globalData)

    if (changed.radius ||
      changed.lineColor ||
      changed.lineWidth ||
      changed.fillColor ||
      changed.fillAlpha ||
      changed.lineAlpha) {
      this.graphics.clear()
      this.graphics.circle(0, 0, state.radius * globalData.toWorldUnits)
      this.fillAndStroke(state, 1)
    }
  }
}
