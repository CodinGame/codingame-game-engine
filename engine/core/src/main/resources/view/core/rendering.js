/* global PIXI */

let renderer = null

let toDestroy = []

export function getRenderer () {
  return renderer
}

export function setRenderer (instance) {
  renderer = instance
}

export function destroyFlagged () {
  for (var i = 0, l = toDestroy.length; i < l; ++i) {
    var destroyable = toDestroy[i]
    destroyable.destroy(true)
  }
  toDestroy = []
}

export function flagForDestructionOnReinit (destroyable) {
  toDestroy.push(destroyable)
}

export function getTexture (name) {
  if (!PIXI.Cache.has(name)) {
    throw new Error(`"${name}" is not in the texture cache`)
  }
  return PIXI.Cache.get(name)
}

export function loadAssets (entries, onProgress) {
  let done = 0
  return Promise.all(entries.map(entry =>
    PIXI.Assets.load(entry.asset)
      .then(entry.onLoad)
      .catch(error => console.warn(error))
      .finally(() => onProgress(++done / entries.length))
  ))
}

export function removeCachedTexture (key) {
  if (PIXI.Cache.has(key)) {
    PIXI.Cache.remove(key)
  }
}

export function setCachedTexture (key, texture) {
  removeCachedTexture(key)
  PIXI.Cache.set(key, texture)
}

export function resolveUrl (baseUrl, url) {
  if (!baseUrl || /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(url)) {
    return url
  }
  if (!baseUrl.endsWith('/') && !url.startsWith('/')) {
    return baseUrl + '/' + url
  }
  return baseUrl + url
}
