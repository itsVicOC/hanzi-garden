import { useEffect, useRef, useState, type ReactNode } from 'react'
import { BookOpen, Home, LockKeyhole, Sticker, Trophy } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button, Dialog, DialogContent, DialogDescription, DialogTitle } from './ui'
import { uniqueHanCharacters } from '../lib/utils'
import { useAppState } from '../state/app-state'

function ParentEntryButton() {
  const navigate = useNavigate()
  const timer = useRef<number | null>(null)
  const [holding, setHolding] = useState(false)

  const start = () => {
    setHolding(true)
    timer.current = window.setTimeout(() => {
      setHolding(false)
      navigate('/parent', { state: { parentUnlocked: true } })
    }, 3000)
  }

  const stop = () => {
    setHolding(false)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = null
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      className={holding ? 'holding' : ''}
      aria-label="家长区，按住三秒进入"
      title="家长区"
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={(event) => {
        if (event.key === 'Enter') navigate('/parent', { state: { parentUnlocked: true } })
      }}
    >
      <LockKeyhole aria-hidden="true" />
    </Button>
  )
}

function Onboarding() {
  const { state, dispatch } = useAppState()
  const [nickname, setNickname] = useState('小朋友')
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const submit = () => {
    const cleanNickname = nickname.trim()
    const rawNameCharacters = Array.from(name).filter((char) => char.trim())
    const nameCharacters = uniqueHanCharacters(name).slice(0, 6)
    if (!cleanNickname || cleanNickname.length > 8) {
      setError('昵称请填写 1 到 8 个字')
      return
    }
    if (rawNameCharacters.length > 6 || rawNameCharacters.some((char) => !/^\p{Script=Han}$/u.test(char))) {
      setError('姓名加餐只填写汉字，最多 6 个')
      return
    }
    dispatch({ type: 'set-profile', profile: { nickname: cleanNickname, nameCharacters } })
  }

  return (
    <Dialog open={!state.profile} onOpenChange={() => undefined}>
      <DialogContent hideClose className="onboarding-dialog">
        <img src="./assets/generated/mascot-welcome.webp" alt="挥手欢迎的彩纸书伙伴" className="onboarding-mascot" />
        <DialogTitle>欢迎来到汉字乐园</DialogTitle>
        <DialogDescription>先给今天的小主人取个称呼吧</DialogDescription>
        <label className="field-label">
          我们怎么称呼你？
          <input value={nickname} maxLength={8} onChange={(event) => setNickname(event.target.value)} />
        </label>
        <label className="field-label">
          想认识姓名里的字（可以不填）
          <input value={name} maxLength={6} onChange={(event) => setName(event.target.value)} placeholder="例如：小明" />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <Button size="large" onClick={submit}>一起出发</Button>
      </DialogContent>
    </Dialog>
  )
}

function RouteRecorder() {
  const location = useLocation()
  const { dispatch } = useAppState()
  useEffect(() => {
    dispatch({ type: 'set-route', route: `#${location.pathname}` })
  }, [dispatch, location.pathname])
  return null
}

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation()
  const showBottomNav = location.pathname === '/' || location.pathname === '/stickers'
  return (
    <div className="app-shell">
      <RouteRecorder />
      <Onboarding />
      <header className="app-header">
        <Link to="/" className="brand" aria-label="彩纸汉字乐园首页">
          <span className="brand-mark"><BookOpen aria-hidden="true" /></span>
          <span>彩纸汉字乐园</span>
        </Link>
        <nav className="header-actions" aria-label="主要导航">
          <Link className="button button-ghost button-icon" to="/" aria-label="首页"><Home aria-hidden="true" /></Link>
          <Link className="button button-ghost button-icon" to="/stickers" aria-label="贴纸册"><Sticker aria-hidden="true" /></Link>
          <ParentEntryButton />
        </nav>
      </header>
      <main>{children}</main>
      {showBottomNav && (
        <nav className="bottom-nav" aria-label="底部导航">
          <Link to="/"><Home aria-hidden="true" /><span>首页</span></Link>
          <Link to="/stickers"><Trophy aria-hidden="true" /><span>贴纸</span></Link>
          <ParentEntryButton />
        </nav>
      )}
    </div>
  )
}
