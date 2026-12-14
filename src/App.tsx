import { useEffect, useRef, useState, type ReactNode } from 'react'
import { getCurrentWindow } from '@tauri-apps/api/window'
import {
  Activity as Pulse, Aperture, ArrowDown, ArrowUpRight, Bug, ChevronDown, ChevronRight,
  Circle, Crosshair, Egg, Eye, Focus, Leaf, Maximize, Minus, Moon, Mountain, Pause,
  Play, Plus, RotateCcw, ScanLine, Settings2, Sprout, Volume2, VolumeX, Wheat, X,
} from 'lucide-react'
import { Atmosphere } from './ambient'
import { Scene } from './Scene'
import { readSettings, saveSettings, type AudioMode, type Settings, type Speed } from './settings'
import { Colony, chamberById, info, phases, presets, type Activity, type Point, type Preset } from './simulation/colony'
import { type Selection, type View } from './simulation/exhibit'

const views: Record<View, { name: string; icon: typeof Leaf }> = {
  natural: { name: 'Doğal', icon: Leaf },
  observation: { name: 'Gözlem', icon: ScanLine },
  night: { name: 'Gece', icon: Moon },
  documentary: { name: 'Belgesel', icon: Aperture },
}
const activityNames: Record<Activity, string> = {
  scout: 'Yiyecek arıyor', carrying: 'Yiyecek taşıyor', nurse: 'Yavrularla ilgileniyor',
  digging: 'Toprağı kazıyor', patrol: 'Yuvada dolaşıyor', queen: 'Yumurta üretiyor',
}
const sounds: Record<AudioMode, string> = { silent: 'Sessiz', ambient: 'Ambiyans', focus: 'Odak' }
const speedOptions: Speed[] = [.5, 1, 2, 4]
const speedLabel = (speed: Speed) => '×' + String(speed).replace('.', ',')
const count = new Intl.NumberFormat('tr-TR')
const native = '__TAURI_INTERNALS__' in window

function IconButton({ label, children, onClick, active, disabled }: {
  label: string; children: ReactNode; onClick: () => void; active?: boolean; disabled?: boolean;
}) {
  return <button type="button" className={'icon-button' + (active ? ' active' : '')}
    aria-label={label} aria-pressed={active} title={label} onClick={onClick} disabled={disabled}>{children}</button>
}

function Dialog({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { dialog.current?.showModal() }, [])
  return <dialog ref={dialog} className="dialog" aria-label={title} onClose={onClose}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div className="dialog-body">
      <div className="dialog-title"><h2>{title}</h2><IconButton label="Kapat" onClick={onClose}><X size={17} /></IconButton></div>
      {children}
    </div>
  </dialog>
}

export function App() {
  const [settings, setSettings] = useState(readSettings)
  const [colony, setColony] = useState(() => new Colony(settings.preset))
  const [selected, select] = useState<Selection | null>(null)
  const [feeding, setFeeding] = useState(false)
  const [cameraKey, setCameraKey] = useState(0)
  const [target, setTarget] = useState<Point>()
  const [viewMenu, setViewMenu] = useState(false)
  const [dialog, setDialog] = useState<'settings' | 'reset' | null>(null)
  const [nextPreset, setNextPreset] = useState(settings.preset)
  const [notice, setNotice] = useState('')
  const [, refresh] = useState(0)
  const resumeSpeed = useRef<Speed>(settings.speed || 1)
  const atmosphere = useRef(new Atmosphere())
  const audioSettings = useRef(settings)
  audioSettings.current = settings
  const viewButton = useRef<HTMLDivElement>(null)
  const update = (patch: Partial<Settings>) => setSettings(current => ({ ...current, ...patch }))

  useEffect(() => { saveSettings(settings); atmosphere.current.update(settings) }, [settings])
  useEffect(() => {
    const unlockAudio = () => {
      atmosphere.current.update(audioSettings.current, true)
      window.removeEventListener('pointerdown', unlockAudio)
      window.removeEventListener('keydown', unlockAudio)
    }
    window.addEventListener('pointerdown', unlockAudio)
    window.addEventListener('keydown', unlockAudio)
    return () => {
      window.removeEventListener('pointerdown', unlockAudio)
      window.removeEventListener('keydown', unlockAudio)
    }
  }, [])
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 2400)
    return () => clearTimeout(timer)
  }, [notice])
  useEffect(() => {
    if (!viewMenu) return
    const outside = (event: globalThis.PointerEvent) => {
      if (event.target instanceof Node && !viewButton.current?.contains(event.target)) setViewMenu(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [viewMenu])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest('button, input, select, dialog')) return
      if (event.code === 'Space' && !dialog) {
        event.preventDefault()
        setSettings(current => {
          if (current.speed) resumeSpeed.current = current.speed
          return { ...current, speed: current.speed ? 0 : resumeSpeed.current }
        })
      } else if (event.key === 'Escape') {
        setViewMenu(false)
        setFeeding(false)
        select(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dialog])

  function setSpeed(speed: Speed) {
    if (speed) resumeSpeed.current = speed
    update({ speed })
  }
  function cameraReset() {
    setTarget(undefined)
    setCameraKey(key => key + 1)
    update({ zoom: 1 })
  }
  function focusAt(point: Point) {
    setTarget({ x: point.x, y: point.y })
    setCameraKey(key => key + 1)
    update({ zoom: Math.max(1.75, settings.zoom) })
  }
  function addFood(x: number) {
    setNotice(colony.addFood(x) ? 'Yüzeye yiyecek bırakıldı.' : 'Yüzey dolu. Biraz yiyecek toplanmasını bekle.')
    setFeeding(false)
    refresh(value => value + 1)
  }
  function setSound(patch: Partial<Settings>) {
    const next = { ...settings, ...patch }
    atmosphere.current.update(next, true)
    setSettings(next)
  }
  async function fullscreen() {
    try {
      if (native) {
        const current = getCurrentWindow()
        await current.setFullscreen(!(await current.isFullscreen()))
      } else if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      setNotice('Tam ekran açılamadı.')
    }
  }
  function resetColony() {
    setColony(new Colony(nextPreset))
    setDialog(null)
    select(null)
    setFeeding(false)
    setTarget(undefined)
    setCameraKey(key => key + 1)
    const speed = nextPreset === 'documentary' ? .5 : 1
    resumeSpeed.current = speed
    update({ preset: nextPreset, speed, zoom: 1, focus: nextPreset === 'focus', view: nextPreset === 'documentary' ? 'documentary' : 'natural' })
    setNotice('Yeni koloni başladı.')
  }

  const ViewIcon = views[settings.view].icon
  const activeRoom = selected?.type === 'room' ? chamberById[selected.id] : undefined
  const activeAnt = selected?.type === 'ant' ? colony.ants.find(ant => ant.id === selected.id) : undefined
  const minutes = Math.floor(colony.time / 60)
  const time = [minutes, Math.floor(colony.time) % 60].map(value => String(value).padStart(2, '0')).join(':')
  const muted = settings.muted || settings.audio === 'silent'
  const status = settings.speed === 0 ? 'Duraklatıldı' : 'Canlı'
  const rooms = colony.rooms

  return <div className={'app' + (settings.focus ? ' focus-mode' : '')}>
    <header className="topbar">
      <div className="identity">
        <img src="/branding/koloni.svg" alt="" width="47" height="47" />
        <div><span className="wordmark">Koloni</span><span className="brand-caption">Living Ant Colony Simulator</span></div>
      </div>
      <div className="top-actions">
        <span className={'live' + (settings.speed === 0 ? ' suspended' : '')}><i />{status}</span>
        <span className="divider" aria-hidden="true" />
        <IconButton label={muted ? 'Ambiyansı aç' : 'Sesi kapat'} onClick={() => setSound(muted ? { muted: false, audio: settings.audio === 'silent' ? 'ambient' : settings.audio } : { muted: true })}>
          {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </IconButton>
        <IconButton label="Odak görünümü" active={settings.focus} onClick={() => update({ focus: !settings.focus })}><Focus size={18} /></IconButton>
        <IconButton label="Tam ekranı değiştir" onClick={() => void fullscreen()}><Maximize size={17} /></IconButton>
        <IconButton label="Ayarlar" onClick={() => setDialog('settings')}><Settings2 size={18} /></IconButton>
      </div>
    </header>

    <main className="workspace">
      <section className="exhibit" aria-label="Yuva gözlemi">
        <div className="exhibit-heading">
          <div className="exhibit-title">
            <p><Mountain size={15} /> YUVA GÖZLEMİ</p>
            <h1>Yeraltı kesiti</h1>
          </div>
          <div className="view-switch" ref={viewButton}>
            <button type="button" className="view-button" aria-expanded={viewMenu} onClick={() => setViewMenu(!viewMenu)} onKeyDown={event => { if (event.key === 'Escape') setViewMenu(false) }}>
              <ViewIcon size={15} /><span>{views[settings.view].name}</span><ChevronDown size={15} />
            </button>
            {viewMenu && <div className="view-options" aria-label="Görünüm modları">
              {(Object.keys(views) as View[]).map(view => {
                const ModeIcon = views[view].icon
                return <button key={view} type="button" aria-pressed={view === settings.view} onClick={() => { update({ view }); setViewMenu(false) }}><ModeIcon size={15} />{views[view].name}</button>
              })}
            </div>}
          </div>
        </div>

        <div className="exhibit-frame">
          <div className="stage">
            <Scene colony={colony} settings={settings} selected={selected} feeding={feeding} onSelect={select}
              onFood={addFood} onZoom={zoom => update({ zoom })} onTick={() => refresh(value => value + 1)}
              cameraKey={cameraKey} target={target} />
            <div className="scene-top">
              <span><Sprout size={14} /> YÜZEY</span>
            </div>
            {feeding && <div className="scene-message" role="status">Yiyecek bırakmak için yüzeye tıkla.</div>}
            {notice && !feeding && <div className="scene-message" role="status">{notice}</div>}
            <div className="zoom-controls" aria-label="Sahne yakınlaştırma">
              <IconButton label="Uzaklaştır" disabled={settings.zoom <= 1} onClick={() => update({ zoom: Math.max(1, settings.zoom - .25) })}><Minus size={15} /></IconButton>
              <span>{Math.round(settings.zoom * 100)}%</span>
              <IconButton label="Yakınlaştır" disabled={settings.zoom >= 3.5} onClick={() => update({ zoom: Math.min(3.5, settings.zoom + .25) })}><Plus size={15} /></IconButton>
              <IconButton label="Kesiti ortala" onClick={cameraReset}><Crosshair size={15} /></IconButton>
            </div>
          </div>
          <div className="controls">
            <div className="clock"><time>{time}</time><span>SİMÜLASYON SÜRESİ</span></div>
            <div className="playback" aria-label="Zaman hızı">
              <IconButton label={settings.speed ? 'Duraklat' : 'Devam et'} onClick={() => setSpeed(settings.speed ? 0 : resumeSpeed.current)}>
                {settings.speed ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
              </IconButton>
              <span className="divider" aria-hidden="true" />
              {speedOptions.map(speed => <button type="button" key={speed} className={settings.speed === speed ? 'speed selected' : 'speed'}
                aria-pressed={settings.speed === speed} onClick={() => setSpeed(speed)}>{speedLabel(speed)}</button>)}
            </div>
            <button type="button" className={'food-button' + (feeding ? ' enabled' : '')} aria-pressed={feeding} onClick={() => setFeeding(!feeding)}>
              {feeding ? <X size={17} /> : <Plus size={17} />}{feeding ? 'İptal et' : 'Yiyecek bırak'}
            </button>
          </div>
        </div>
        <div className="exhibit-footer">
          <span><ArrowDown size={13} /> Yakınlaşmak için tekerleği kullan<span className="hint-more"> · Gezinmek için sürükle</span></span>
          <span><kbd>Space</kbd> Duraklat / devam et</span>
        </div>
      </section>

      {!settings.focus && <aside className="sidebar" aria-label="Koloni bilgileri">
        <div className="status-section">
          <div className="side-label"><Pulse size={14} /> KOLONİ DURUMU</div>
          <h2>{presets[settings.preset]}</h2>
          <div className="maturity"><span><i />{phases[colony.level]} evresi</span><span className="maturity-track" aria-label={'Evre ' + (colony.level + 1) + ' / 4'}>{phases.map((phase, i) => <i key={phase} className={i <= colony.level ? 'lit' : ''} />)}</span></div>
          <div className="metrics">
            <Metric icon={<Bug />} value={colony.ants.length} label="Karınca" />
            <Metric icon={<Wheat />} value={colony.stock} label="Yiyecek stoku" />
            <Metric icon={<Egg />} value={colony.eggs.length} label="Yumurta / larva" />
            <Metric icon={<Circle />} value={rooms.length} label="Açık oda" />
          </div>
        </div>
        <div className="room-section">
          <div className="side-label"><ScanLine size={14} /> YUVA AĞI</div>
          <div className="room-list">
            {rooms.map((room, index) => <button type="button" key={room.id} className={activeRoom === room ? 'room-button chosen' : 'room-button'}
              aria-pressed={activeRoom === room} onClick={() => select({ type: 'room', id: room.id })}>
              <span className="room-dot" style={{ color: info[room.kind].color }} />
              <span>{info[room.kind].name}{room.level ? ' · ' + (rooms.slice(0, index).filter(other => other.kind === room.kind).length + 1) : ''}</span>
              <ChevronRight size={14} />
            </button>)}
          </div>
        </div>
        <div className="inspect">
          <div className="side-label"><Eye size={14} /> SEÇİM
            {selected && <IconButton label="Seçimi temizle" onClick={() => select(null)}><X size={14} /></IconButton>}
          </div>
          {activeRoom && <><h3>{info[activeRoom.kind].name}</h3><p>{info[activeRoom.kind].description}</p>
            {activeRoom.kind === 'food' && <p>Yuvanın toplam stoku {colony.stock} · Taşıyan işçi {colony.ants.filter(ant => ant.activity === 'carrying').length}</p>}
            {activeRoom.kind === 'nursery' && <p>Yumurta ve larva {colony.eggs.length}</p>}
            {activeRoom.kind === 'dig' && <p>Tamamlanan işçi ziyareti {colony.dig}</p>}
            <button type="button" className="text-button" onClick={() => focusAt(activeRoom)}>Odaya odaklan <ArrowUpRight size={14} /></button></>}
          {activeAnt && <><h3>{activeAnt.activity === 'queen' ? 'Kraliçe' : 'İşçi ' + activeAnt.id}</h3>
            <p>{activityNames[activeAnt.activity]}</p>
            <p>Hedef · {activeAnt.activity === 'scout' ? 'Yüzeydeki yiyecek' : info[chamberById[activeAnt.target].kind].name}</p>
            <button type="button" className="text-button" onClick={() => focusAt(activeAnt)}>Karıncaya odaklan <ArrowUpRight size={14} /></button></>}
          {!selected && <p>İncelemek için kesitteki bir karıncayı veya odayı seç.</p>}
        </div>
        <button type="button" className="reset-button" onClick={() => { setNextPreset(settings.preset); setDialog('reset') }}>
          <RotateCcw size={15} /> Yeni koloni
        </button>
      </aside>}
    </main>

    {dialog === 'settings' && <Dialog title="Ayarlar" onClose={() => setDialog(null)}>
      <label className="field">Ses ortamı
        <select value={settings.audio} onChange={event => setSound({ audio: event.target.value as AudioMode, muted: false })}>
          {Object.entries(sounds).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
        </select>
      </label>
      <label className="field">Genel ses <span>{Math.round(settings.master * 100)}%</span>
        <input type="range" min="0" max="1" step=".01" value={settings.master} onChange={event => setSound({ master: Number(event.target.value) })} />
      </label>
      <label className="field">Ortam sesi <span>{Math.round(settings.ambient * 100)}%</span>
        <input type="range" min="0" max="1" step=".01" value={settings.ambient} onChange={event => setSound({ ambient: Number(event.target.value) })} />
      </label>
      <label className="toggle"><input type="checkbox" checked={settings.muted} onChange={event => setSound({ muted: event.target.checked })} /> Sesi kapat</label>
      <label className="toggle"><input type="checkbox" checked={settings.labels} onChange={event => update({ labels: event.target.checked })} /> Kesitte oda etiketlerini göster</label>
    </Dialog>}
    {dialog === 'reset' && <Dialog title="Yeni koloni" onClose={() => setDialog(null)}>
      <p>Yeni bir deneyim başlattığında bu yuvanın ilerlemesi sıfırlanır.</p>
      <label className="field">Deneyim
        <select value={nextPreset} onChange={event => setNextPreset(event.target.value as Preset)}>
          {Object.entries(presets).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
        </select>
      </label>
      <div className="dialog-actions"><button type="button" className="view-button" onClick={() => setDialog(null)}>Vazgeç</button>
        <button type="button" className="food-button" onClick={resetColony}>Koloniyi başlat</button></div>
    </Dialog>}
  </div>
}

function Metric({ icon, value, label }: { icon: ReactNode; value: number; label: string }) {
  return <div className="metric"><div>{icon}<strong>{count.format(value)}</strong></div><span>{label}</span></div>
}
