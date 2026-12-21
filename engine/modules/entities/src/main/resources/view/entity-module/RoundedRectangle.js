import { Shape } from './Shape.js'

export class RoundedRectangle extends Shape {
  static defaultSideLength () {
    return 100
  }

  static defaultRadius () {
    return 20
  }

  constructor () {
    super()
    Object.assign(this.defaultState, {
      width: RoundedRectangle.defaultSideLength(),
      height: RoundedRectangle.defaultSideLength(),
      radius: RoundedRectangle.defaultRadius()
    })
  }

  initDisplay () {
    super.initDisplay()
    this.graphics.roundRect(0, 0, this.defaultState.width, this.defaultState.height, this.defaultState.radius)
    this.fillAndStroke(this.defaultState)
  }

  updateDisplay (state, changed, globalData) {
    super.updateDisplay(state, changed, globalData)
    if (changed.lineWidth ||
      changed.lineColor ||
      changed.lineAlpha ||
      changed.fillColor ||
      changed.radius ||
      changed.height ||
      changed.width) {
      this.graphics.clear()
      this.graphics.roundRect(0, 0,
        state.width * globalData.toWorldUnits,
        state.height * globalData.toWorldUnits,
        state.radius * globalData.toWorldUnits)
      this.fillAndStroke(state)
    }
  }
}
