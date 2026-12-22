import { SpriteBasedEntity } from './SpriteBasedEntity.js'
import { getTexture } from '../core/rendering.js'

/* global PIXI */

export class Sprite extends SpriteBasedEntity {
  initDisplay () {
    super.initDisplay()
    if (this.defaultState.image === null) {
      this.graphics = new PIXI.Sprite(PIXI.Texture.EMPTY)
    } else {
      this.graphics = new PIXI.Sprite(getTexture(this.defaultState.image))
    }
  }
}
