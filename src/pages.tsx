import { useEffect, useRef, useState, type ElementType } from 'react'
import {
  ArrowLeft, ArrowRight, Badge, BookOpen, Bus, Check, ChevronRight, Circle,
  CircleStop, Flower2, Hand, Heart, House, KeyRound, LockKeyhole, Mic2,
  Play, RotateCcw, Settings, Smile, Sparkles, Star, Sun, Trophy, Volume2,
} from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { lessonId, safetySigns, weeks } from './data/course'
import { isSingleHan, uniqueHanCharacters } from './lib/utils'
import { speak, useAppState } from './state/app-state'
import {
  AlertDialog, AlertDialogContent, AlertDialogTrigger, Button, Progress, Slider,
  Switch, Tabs, TabsContent, TabsList, TabsTrigger,
} from './components/ui'

const stickerIcons: ElementType[] = [Badge, Heart, House, KeyRound, Mic2, Circle, Hand, Smile, Sun, Flower2, Bus, CircleStop]
const paperColors = ['coral', 'yellow', 'green', 'blue']

function StickerBadge({ weekId, unlocked, large = false }: { weekId: number; unlocked: boolean; large?: boolean }) {
  const Icon = stickerIcons[weekId - 1]
  return (
    <div className={`sticker-badge sticker-${paperColors[(weekId - 1) % paperColors.length]} ${unlocked ? 'unlocked' : 'locked'} ${large ? 'sticker-large' : ''}`}>
      {unlocked ? <Icon aria-hidden="true" /> : <LockKeyhole aria-hidden="true" />}
    </div>
  )
}

export function HomePage() {
  const { state, nextLesson, getWeekCharacters, getWeekProgress, isWeekUnlocked } = useAppState()
  const totalDone = state.completedLessonIds.length
  const currentWeekId = nextLesson?.weekId ?? 12
  const currentWeek = weeks[currentWeekId - 1]

  return (
    <div className="page home-page">
      <section className="home-hero">
        <img src="./assets/generated/home-garden.webp" alt="彩纸拼贴的学习花园" />
        <div className="hero-copy">
          <span className="eyebrow">第 {currentWeekId} 周 · {currentWeek.title}</span>
          <h1>{state.profile?.nickname ?? '小朋友'}，今天认识一个新朋友</h1>
          <p>{currentWeek.subtitle}</p>
          {nextLesson ? (
            <Link className="button button-primary button-large" to={`/learn/${nextLesson.weekId}/${nextLesson.day}`}>
              <Play aria-hidden="true" />继续学习
            </Link>
          ) : (
            <Link className="button button-primary button-large" to="/review/12"><Trophy aria-hidden="true" />全部完成</Link>
          )}
        </div>
      </section>

      <section className="progress-band" aria-label="总学习进度">
        <div><strong>{totalDone}</strong><span>已经见过的课次</span></div>
        <Progress value={(totalDone / 60) * 100} label={`已完成 ${totalDone} 课`} />
        <div className="progress-sticker"><StickerBadge weekId={Math.max(1, currentWeekId - (getWeekProgress(currentWeekId) === 0 ? 1 : 0))} unlocked={state.unlockedStickerIds.length > 0} /></div>
      </section>

      {state.profile?.nameCharacters.length ? (
        <section className="name-bonus content-section">
          <div className="section-heading"><div><span className="eyebrow">姓名加餐</span><h2>这些字属于你</h2></div><Sparkles aria-hidden="true" /></div>
          <div className="name-characters">
            {state.profile.nameCharacters.map((glyph) => (
              <button key={glyph} type="button" onClick={() => speak(glyph, state.speechSettings)}>{glyph}<Volume2 aria-hidden="true" /></button>
            ))}
          </div>
        </section>
      ) : null}

      <section className="content-section">
        <div className="section-heading"><div><span className="eyebrow">12 周小路</span><h2>每周五个字</h2></div><BookOpen aria-hidden="true" /></div>
        <div className="week-grid">
          {weeks.map((week) => {
            const progress = getWeekProgress(week.id)
            const unlocked = isWeekUnlocked(week.id)
            return (
              <article className={`week-card paper-${paperColors[(week.id - 1) % paperColors.length]} ${unlocked ? '' : 'week-locked'}`} key={week.id}>
                <div className="week-card-top"><span>第 {week.id} 周</span>{unlocked ? <span>{progress}/5</span> : <LockKeyhole aria-label="尚未解锁" />}</div>
                <h3>{week.title}</h3>
                <div className="mini-glyphs">{getWeekCharacters(week.id).map((item) => <span key={item.glyph}>{item.glyph}</span>)}</div>
                {unlocked && (
                  <Link className="week-link" to={progress >= 5 ? `/review/${week.id}` : `/learn/${week.id}/${progress + 1}`} aria-label={progress >= 5 ? `复习第 ${week.id} 周` : `学习第 ${week.id} 周`}>
                    <ChevronRight aria-hidden="true" />
                  </Link>
                )}
              </article>
            )
          })}
        </div>
      </section>

      <section className="sign-band">
        <div><span className="eyebrow">生活里找一找</span><h2>看懂常见标识</h2></div>
        <div className="sign-list">
          {safetySigns.map((sign) => <button key={sign} type="button" onClick={() => speak(sign, state.speechSettings)}>{sign}</button>)}
        </div>
      </section>
    </div>
  )
}

function LessonSteps({ step }: { step: number }) {
  const labels = ['认一认', '听一听', '玩一玩']
  return <ol className="lesson-steps">{labels.map((label, index) => <li key={label} className={index <= step ? 'active' : ''}><span>{index + 1}</span>{label}</li>)}</ol>
}

function makeOptions(glyphs: string[], target: string, seed: number) {
  const others = glyphs.filter((glyph) => glyph !== target).slice(0, 3)
  const result = [...others]
  result.splice(seed % 4, 0, target)
  return result
}

export function LearnPage() {
  const params = useParams()
  const weekId = Number(params.week)
  const day = Number(params.day)
  const navigate = useNavigate()
  const { state, dispatch, getWeekCharacters, isWeekUnlocked } = useAppState()
  const [step, setStep] = useState(0)
  const [wrong, setWrong] = useState('')
  const [found, setFound] = useState(false)
  const [celebratingLessonKey, setCelebratingLessonKey] = useState<string | null>(null)
  const lessonKey = `${weekId}-${day}`
  const celebrating = celebratingLessonKey === lessonKey

  useEffect(() => {
    setStep(0)
    setWrong('')
    setFound(false)
  }, [lessonKey])

  if (!Number.isInteger(weekId) || !Number.isInteger(day) || weekId < 1 || weekId > 12 || day < 1 || day > 5) return <Navigate to="/" replace />
  if (!isWeekUnlocked(weekId)) return <Navigate to="/" replace />

  const week = weeks[weekId - 1]
  const characters = getWeekCharacters(weekId)
  const target = characters[day - 1]
  const options = makeOptions(characters.map((item) => item.glyph), target.glyph, weekId + day)
  const alreadyDone = state.completedLessonIds.includes(lessonId(weekId, day))

  const choose = (glyph: string) => {
    if (glyph === target.glyph) {
      setFound(true)
      setWrong('')
      speak(`找到了，${target.glyph}`, state.speechSettings)
    } else {
      setWrong(glyph)
      speak(`再看一看，找${target.glyph}`, state.speechSettings)
    }
  }

  const complete = () => {
    dispatch({ type: 'complete-lesson', weekId, day })
    setCelebratingLessonKey(lessonKey)
    speak('完成啦，真棒！', state.speechSettings)
  }

  if (celebrating) {
    const next = day < 5 ? `/learn/${weekId}/${day + 1}` : `/review/${weekId}`
    return (
      <div className="page celebration-page">
        <img src="./assets/generated/mascot-celebrate.webp" alt="开心庆祝的彩纸书伙伴" />
        <span className="eyebrow">今日贴纸已收好</span>
        <h1>你和“{target.glyph}”成为朋友啦</h1>
        <div className="celebration-actions">
          <Button variant="secondary" onClick={() => navigate('/')}>回到花园</Button>
          <Button onClick={() => navigate(next)}>{day < 5 ? '下一个字' : '本周复习'}<ArrowRight aria-hidden="true" /></Button>
        </div>
      </div>
    )
  }

  return (
    <div className="page lesson-page">
      <div className="lesson-topbar">
        <Button variant="ghost" size="icon" aria-label="返回首页" onClick={() => navigate('/')}><ArrowLeft aria-hidden="true" /></Button>
        <div><span>第 {weekId} 周</span><strong>{week.title}</strong></div>
        <span className="day-pill">第 {day} 天</span>
      </div>
      <LessonSteps step={step} />

      <section className="lesson-stage">
        {step === 0 && (
          <div className="recognize-stage">
            <div className="giant-glyph paper-yellow">{target.glyph}</div>
            <div className="lesson-copy"><span className="eyebrow">今天的新朋友</span><h1>{target.word}</h1><p>{target.example}</p></div>
            <Button size="icon" variant="paper" aria-label={`朗读${target.glyph}`} onClick={() => speak(target.speechText, state.speechSettings)}><Volume2 aria-hidden="true" /></Button>
          </div>
        )}
        {step === 1 && (
          <div className="listen-stage">
            <img src={week.scene} alt={`${week.title}彩纸场景`} />
            <div className="scene-prompt">
              <span className="scene-glyph">{target.glyph}</span>
              <div><h1>{target.word}</h1><p>{target.example}</p></div>
              <Button size="icon" aria-label="再听一遍" onClick={() => speak(target.speechText, state.speechSettings)}><Volume2 aria-hidden="true" /></Button>
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="game-stage">
            <img src="./assets/generated/mascot-thinking.webp" alt="正在思考的彩纸书伙伴" />
            <div className="game-copy"><span className="eyebrow">听音找字</span><h1>找到“{target.glyph}”</h1><Button size="icon" variant="secondary" aria-label="播放题目" onClick={() => speak(`请找到${target.glyph}`, state.speechSettings)}><Volume2 aria-hidden="true" /></Button></div>
            <div className="choice-grid">
              {options.map((glyph) => (
                <button key={glyph} type="button" className={`${wrong === glyph ? 'wrong' : ''} ${found && glyph === target.glyph ? 'correct' : ''}`} onClick={() => choose(glyph)} disabled={found}>{glyph}{found && glyph === target.glyph && <Check aria-hidden="true" />}</button>
              ))}
            </div>
            {wrong && <p className="gentle-hint">没关系，再仔细看一看</p>}
          </div>
        )}
      </section>

      <div className="lesson-footer">
        {step > 0 && <Button variant="secondary" onClick={() => setStep(step - 1)}><ArrowLeft aria-hidden="true" />上一步</Button>}
        {step < 2 ? <Button onClick={() => setStep(step + 1)}>下一步<ArrowRight aria-hidden="true" /></Button> : <Button disabled={!found && !alreadyDone} onClick={complete}>完成今天<Star aria-hidden="true" /></Button>}
      </div>
    </div>
  )
}

export function ReviewPage() {
  const weekId = Number(useParams().week)
  const navigate = useNavigate()
  const { state, getWeekCharacters, getWeekProgress, isWeekUnlocked } = useAppState()
  const [round, setRound] = useState(0)
  const [index, setIndex] = useState(0)
  const [wrong, setWrong] = useState('')
  const [answerLocked, setAnswerLocked] = useState(false)
  const advanceTimer = useRef<number | null>(null)
  useEffect(() => () => {
    if (advanceTimer.current) window.clearTimeout(advanceTimer.current)
  }, [])
  if (!Number.isInteger(weekId) || weekId < 1 || weekId > 12 || !isWeekUnlocked(weekId)) return <Navigate to="/" replace />
  const week = weeks[weekId - 1]
  const characters = getWeekCharacters(weekId)
  const activities = [
    { title: '听音找字', prompt: `听一听，找到“${characters[Math.min(index, 4)].glyph}”`, kind: 'listen' },
    { title: '字图配对', prompt: `哪一个字和“${characters[Math.min(index, 4)].word}”配在一起？`, kind: 'match' },
    { title: '场景找字', prompt: `在生活场景里找一找“${characters[Math.min(index, 4)].word}”`, kind: 'scene' },
    { title: '故事补字', prompt: '故事里缺了哪个字？', kind: 'story' },
  ] as const
  const activity = activities[round]
  const done = round >= activities.length
  const target = characters[Math.min(index, characters.length - 1)]
  const options = makeOptions(characters.map((item) => item.glyph), target.glyph, weekId + index)

  const choose = (glyph: string) => {
    if (answerLocked || done) return
    if (glyph === target.glyph) {
      setWrong('')
      setAnswerLocked(true)
      speak(`对啦，是${glyph}`, state.speechSettings)
      advanceTimer.current = window.setTimeout(() => {
        setAnswerLocked(false)
        if (index < characters.length - 1) setIndex(index + 1)
        else {
          setIndex(0)
          setRound((value) => value + 1)
        }
      }, 350)
    } else {
      setWrong(glyph)
      speak(`再试一次，找${target.glyph}`, state.speechSettings)
    }
  }

  if (getWeekProgress(weekId) < 5) return <Navigate to={`/learn/${weekId}/${getWeekProgress(weekId) + 1}`} replace />
  if (done) return (
    <div className="page celebration-page">
      <StickerBadge weekId={weekId} unlocked large />
      <span className="eyebrow">第 {weekId} 周完成</span>
      <h1>“{week.sticker}”已经放进贴纸册</h1>
      <Button onClick={() => navigate(weekId < 12 ? `/learn/${weekId + 1}/1` : '/stickers')}>{weekId < 12 ? '走向下一周' : '看看贴纸册'}<ArrowRight aria-hidden="true" /></Button>
    </div>
  )

  return (
    <div className="page review-page">
      <div className="review-scene"><img src={week.scene} alt={`${week.title}复习场景`} /><div><span>本周复习 · {activity.title}</span><h1>{week.title}</h1></div></div>
      <Progress value={((round * 5 + index) / 20) * 100} label={`复习第 ${round * 5 + index + 1} 个字`} />
      <section className="review-game">
        <div className="review-prompt">
          <Button size="icon" onClick={() => speak(activity.kind === 'story' ? target.example : activity.prompt, state.speechSettings)} aria-label="播放题目"><Volume2 aria-hidden="true" /></Button>
          <div><span className="eyebrow">第 {round + 1} 关 / 4</span><h2>{activity.kind === 'story' ? target.example.replace(target.glyph, '□') : activity.prompt}</h2></div>
        </div>
        {activity.kind !== 'listen' && <img className="review-activity-image" src={week.scene} alt={`${week.title}图片`} />}
        <div className="review-options">{options.map((glyph) => <button key={glyph} type="button" className={wrong === glyph ? 'wrong' : ''} onClick={() => choose(glyph)} disabled={answerLocked}>{glyph}</button>)}</div>
        {wrong && <p className="gentle-hint">慢慢来，再听一次也可以</p>}
      </section>
    </div>
  )
}

export function StickersPage() {
  const { state } = useAppState()
  return (
    <div className="page stickers-page">
      <div className="page-title"><span className="eyebrow">我的收藏</span><h1>彩纸贴纸册</h1><p>每完成一周，就会多一枚新贴纸。</p></div>
      <div className="sticker-grid">
        {weeks.map((week) => {
          const unlocked = state.unlockedStickerIds.includes(`week-${week.id}`)
          return <article key={week.id} className={unlocked ? '' : 'sticker-card-locked'}><StickerBadge weekId={week.id} unlocked={unlocked} large /><span>第 {week.id} 周</span><h2>{unlocked ? week.sticker : '等待发现'}</h2></article>
        })}
      </div>
    </div>
  )
}

function WeekEditor({ weekId }: { weekId: number }) {
  const { getWeekCharacters, dispatch } = useAppState()
  const [values, setValues] = useState(() => getWeekCharacters(weekId).map((item) => item.glyph))
  const [error, setError] = useState('')

  useEffect(() => {
    setValues(getWeekCharacters(weekId).map((item) => item.glyph))
    setError('')
  }, [getWeekCharacters, weekId])

  const update = (index: number, raw: string) => {
    const glyph = Array.from(raw).at(-1) ?? ''
    const next = [...values]
    next[index] = glyph
    setValues(next)
    if (!isSingleHan(glyph) || new Set(next).size !== 5) {
      setError('每格填写一个不重复的汉字')
      return
    }
    setError('')
    dispatch({ type: 'set-week-characters', weekId, characters: next })
  }

  return <div className="week-editor"><span>第 {weekId} 周</span><div>{values.map((glyph, index) => <input key={`${weekId}-${index}`} aria-label={`第${weekId}周第${index + 1}个字`} value={glyph} maxLength={1} onChange={(event) => update(index, event.target.value)} />)}</div>{error && <small>{error}</small>}</div>
}

export function ParentPage() {
  const navigate = useNavigate()
  const { state, dispatch, getWeekProgress } = useAppState()
  const location = useLocation()
  const parentUnlocked = (location.state as { parentUnlocked?: boolean } | null)?.parentUnlocked === true
  const [nickname, setNickname] = useState(state.profile?.nickname ?? '')
  const [name, setName] = useState(state.profile?.nameCharacters.join('') ?? '')
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])

  useEffect(() => {
    const load = () => setVoices(window.speechSynthesis?.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith('zh')) ?? [])
    load()
    window.speechSynthesis?.addEventListener('voiceschanged', load)
    return () => window.speechSynthesis?.removeEventListener('voiceschanged', load)
  }, [])

  const saveProfile = () => dispatch({ type: 'set-profile', profile: { nickname: nickname.trim() || '小朋友', nameCharacters: uniqueHanCharacters(name).slice(0, 6) } })

  if (!parentUnlocked) return <Navigate to="/" replace />

  return (
    <div className="page parent-page">
      <div className="parent-heading"><div><span className="eyebrow">家长区</span><h1>陪孩子轻松认识汉字</h1></div><Button variant="secondary" onClick={() => navigate('/')}><ArrowLeft aria-hidden="true" />返回儿童首页</Button></div>
      <Tabs defaultValue="progress" className="parent-tabs">
        <TabsList className="tabs-list">
          <TabsTrigger value="progress"><Trophy aria-hidden="true" />学习进度</TabsTrigger>
          <TabsTrigger value="words"><BookOpen aria-hidden="true" />每周字表</TabsTrigger>
          <TabsTrigger value="settings"><Settings aria-hidden="true" />设置</TabsTrigger>
        </TabsList>
        <TabsContent value="progress" className="tab-panel">
          <div className="parent-summary"><div><strong>{state.completedLessonIds.length}</strong><span>已完成课次</span></div><div><strong>{state.unlockedStickerIds.length}</strong><span>已获得贴纸</span></div><div><strong>{60 - state.completedLessonIds.length}</strong><span>待探索课次</span></div></div>
          <div className="progress-weeks">{weeks.map((week) => <div key={week.id}><span>第 {week.id} 周 · {week.title}</span><div className="day-dots">{Array.from({ length: 5 }, (_, index) => <i key={index} className={state.completedLessonIds.includes(lessonId(week.id, index + 1)) ? 'done' : ''}>{index + 1}</i>)}</div><strong>{getWeekProgress(week.id)}/5</strong></div>)}</div>
        </TabsContent>
        <TabsContent value="words" className="tab-panel">
          <div className="panel-intro"><h2>调整每周字表</h2><p>每周保持五个不重复汉字，修改后会立即保存到本设备。</p></div>
          <div className="week-editor-list">{weeks.map((week) => <WeekEditor key={week.id} weekId={week.id} />)}</div>
        </TabsContent>
        <TabsContent value="settings" className="tab-panel settings-panel">
          <div className="settings-group"><h2>孩子资料</h2><label className="field-label">昵称<input value={nickname} maxLength={8} onChange={(event) => setNickname(event.target.value)} /></label><label className="field-label">姓名汉字加餐<input value={name} maxLength={6} onChange={(event) => setName(event.target.value)} /></label><Button onClick={saveProfile}>保存资料</Button></div>
          <div className="settings-group"><h2>普通话朗读</h2><div className="setting-row"><span>开启朗读</span><Switch checked={state.speechSettings.enabled} onCheckedChange={(enabled) => dispatch({ type: 'set-speech', settings: { enabled } })} label="开启朗读" /></div><label className="field-label">声音来源<select value={state.speechSettings.source} onChange={(event) => dispatch({ type: 'set-speech', settings: { source: event.target.value === 'device' ? 'device' : 'teacher' } })}><option value="teacher">温柔女老师</option><option value="device">设备中文声音</option></select></label><label className="field-label">设备中文声音<select value={state.speechSettings.voiceName} disabled={state.speechSettings.source === 'teacher'} onChange={(event) => dispatch({ type: 'set-speech', settings: { voiceName: event.target.value } })}><option value="">自动选择</option>{voices.map((voice) => <option key={voice.name} value={voice.name}>{voice.name}</option>)}</select></label><div className="setting-row slider-setting"><span>语速</span><Slider value={[state.speechSettings.rate]} onValueChange={([rate]) => dispatch({ type: 'set-speech', settings: { rate } })} min={0.65} max={1} step={0.05} label="朗读速度" /><strong>{state.speechSettings.rate.toFixed(2)}</strong></div><Button variant="secondary" onClick={() => speak('你好，欢迎来到彩纸汉字乐园。', state.speechSettings)}><Volume2 aria-hidden="true" />试听</Button></div>
          <div className="settings-group danger-zone"><h2>重新开始</h2><p>会清除昵称、字表、课程进度和全部贴纸。</p><AlertDialog><AlertDialogTrigger asChild><Button variant="danger"><RotateCcw aria-hidden="true" />重置全部记录</Button></AlertDialogTrigger><AlertDialogContent title="确定重新开始吗？" description="本设备上的学习记录将被清除，无法恢复。" cancelText="先不重置" actionText="确认清除" onAction={() => { dispatch({ type: 'reset' }); navigate('/') }} /></AlertDialog></div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
