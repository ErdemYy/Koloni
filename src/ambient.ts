import type { Settings } from './settings'

export class Atmosphere {
  private context?: AudioContext
  private wind?: BiquadFilterNode
  private earth?: BiquadFilterNode
  private gain?: GainNode

  private create() {
    const ctx = new AudioContext()
    this.context = ctx
    const duration = ctx.sampleRate * 5
    const samples = ctx.createBuffer(1, duration, ctx.sampleRate)
    const data = samples.getChannelData(0)
    let noise = 0
    for (let i = 0; i < duration; i++) {
      noise = (noise + (Math.random() * 2 - 1) * .037) / 1.037
      data[i] = noise * Math.min(1, i / 2000, (duration - i) / 2000) * 2.6
    }
    const source = ctx.createBufferSource()
    source.buffer = samples
    source.loop = true
    this.wind = ctx.createBiquadFilter()
    this.wind.type = 'bandpass'
    this.wind.Q.value = .45
    const surface = ctx.createGain()
    surface.gain.value = .24
    this.earth = ctx.createBiquadFilter()
    this.earth.type = 'lowpass'
    const burrow = ctx.createGain()
    burrow.gain.value = .5
    const breeze = ctx.createOscillator()
    breeze.frequency.value = .093
    const movement = ctx.createGain()
    movement.gain.value = 63
    breeze.connect(movement).connect(this.wind.frequency)
    breeze.start()
    this.gain = ctx.createGain()
    this.gain.gain.value = 0
    source.connect(this.wind).connect(surface).connect(this.gain)
    source.connect(this.earth).connect(burrow).connect(this.gain)
    this.gain.connect(ctx.destination)
    source.start()
  }

  update(settings: Settings, activate = false) {
    const audible = settings.audio !== 'silent' && !settings.muted
    try {
      if (!this.context && activate && audible) this.create()
      const ctx = this.context
      if (!ctx || !this.wind || !this.earth || !this.gain) return
      if (activate && audible && ctx.state === 'suspended') void ctx.resume().catch(() => undefined)
      const focus = settings.audio === 'focus'
      this.wind.frequency.setTargetAtTime(focus ? 145 : 340, ctx.currentTime, .4)
      this.earth.frequency.setTargetAtTime(focus ? 95 : 145, ctx.currentTime, .4)
      this.gain.gain.setTargetAtTime(audible ? settings.master * settings.ambient * (focus ? .29 : .48) : 0, ctx.currentTime, .18)
    } catch {
      // Simulation remains usable when the audio device is unavailable.
    }
  }
}
