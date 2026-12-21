import { Shape } from './Shape.js'

export class Polygon extends Shape {
  constructor () {
    super()
    Object.assign(this.defaultState, {
      points: []
    })
  }

  updateDisplay (state, changed, globalData) {
    super.updateDisplay(state, changed, globalData)
    if (changed.lineWidth ||
      changed.lineColor ||
      changed.lineAlpha ||
      changed.fillColor ||
      changed.points) {
      this.graphics.clear()
      this.graphics.poly(state.points.map(coord => coord * globalData.toWorldUnits))
      this.fillAndStroke(state)
    }
  }
}
