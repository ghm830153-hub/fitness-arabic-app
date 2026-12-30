import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Bell, CalendarDays, ChevronLeft, Dumbbell, Flame, Footprints,
  HeartPulse, Home, Play, Plus, Settings, Timer, Trophy, User,
  Activity, Droplets, Moon, Volume2, VolumeX, Check, X, Users,
  Search, Heart, MessageCircle, Bookmark, Pause, Music2, Zap, Share2
} from 'lucide-react'
import './App.css'

type Tab = 'home' | 'community' | 'workouts' | 'schedule' | 'profile'

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const workouts = [
  { id: 1, title: 'تمرين القوة الكامل', type: 'قوة', duration: 45, kcal: 420, level: 'متوسط', image: '/images/strength.jpg' },
  { id: 2, title: 'يوغا الصباح', type: 'مرونة', duration: 25, kcal: 180, level: 'مبتدئ', image: '/images/yoga.jpg' },
  { id: 3, title: 'كارديو وحرق دهون', type: 'كارديو', duration: 30, kcal: 350, level: 'قوي', image: '/images/cardio.jpg' },
]

function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [selectedWorkout, setSelectedWorkout] = useState(workouts[0])
  const [seconds, setSeconds] = useState(45 * 60)
  const [running, setRunning] = useState(false)
  const [sound, setSound] = useState(true)
  const [notificationEnabled, setNotificationEnabled] = useState(false)
  const [toast, setToast] = useState('')
  const [water, setWater] = useState(() => Number(localStorage.getItem('water') || 5))
  const [completed, setCompleted] = useState(() => Number(localStorage.getItem('completed') || 3))
  const [communityFeed, setCommunityFeed] = useState([
    { id: 1, name: 'يوسف الرياضي', text: '100٪ انضباط. اليوم حطمت رقمي الشخصي في الجري 🔥', likes: 438, comments: 28, mine: false },
    { id: 2, name: 'سارة فتنس', text: 'تحدي 30 يوم اكتمل بنجاح. كن مخلص لنفسك قبل الجميع 💪', likes: 291, comments: 16, mine: false },
  ])
  const [musicPlaying, setMusicPlaying] = useState(false)
  const [track, setTrack] = useState(0)
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null)
  const intervalRef = useRef<number | null>(null)
  const audioRef = useRef<AudioContext | null>(null)
  const beatRef = useRef<number | null>(null)

  useEffect(() => {
    if (!running) return
    intervalRef.current = window.setInterval(() => {
      setSeconds(v => {
        if (v <= 1) {
          setRunning(false)
          setCompleted(x => x + 1)
          setToast('أحسنت! تم إكمال التمرين')
          if (sound) new Audio('/beep.mp3').play().catch(() => {})
          return 0
        }
        return v - 1
      })
    }, 1000)
    return () => { if (intervalRef.current) window.clearInterval(intervalRef.current) }
  }, [running, sound])

  useEffect(() => { localStorage.setItem('water', String(water)) }, [water])
  useEffect(() => { localStorage.setItem('completed', String(completed)) }, [completed])
  useEffect(() => { if (toast) { const id = window.setTimeout(() => setToast(''), 3000); return () => window.clearTimeout(id) } }, [toast])
  useEffect(() => {
    const captureInstallPrompt = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as InstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', captureInstallPrompt)
    return () => window.removeEventListener('beforeinstallprompt', captureInstallPrompt)
  }, [])

  const time = useMemo(() => `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`, [seconds])

  const enableNotifications = async () => {
    if (!('Notification' in window)) { setToast('الإشعارات غير مدعومة في هذا المتصفح'); return }
    const permission = await Notification.requestPermission()
    setNotificationEnabled(permission === 'granted')
    setToast(permission === 'granted' ? 'تم تفعيل الإشعارات' : 'لم يتم تفعيل الإشعارات')
  }

  const startWorkout = (workout = selectedWorkout) => {
    setSelectedWorkout(workout)
    setSeconds(workout.duration * 60)
    setRunning(true)
    setTab('home')
  }

  const stopMusic = () => {
    if (beatRef.current) window.clearInterval(beatRef.current)
    beatRef.current = null
    audioRef.current?.close().catch(() => {})
    audioRef.current = null
    setMusicPlaying(false)
  }

  const toggleMusic = () => {
    if (musicPlaying) { stopMusic(); return }
    const context = new AudioContext()
    audioRef.current = context
    const frequencies = [110, 146.83, 174.61]
    let step = 0
    const playBeat = () => {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = track === 1 ? 'triangle' : 'sine'
      oscillator.frequency.value = frequencies[track] * (step % 4 === 0 ? 2 : 1)
      gain.gain.setValueAtTime(0.0001, context.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.07, context.currentTime + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.28)
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start()
      oscillator.stop(context.currentTime + 0.3)
      step++
    }
    playBeat()
    beatRef.current = window.setInterval(playBeat, track === 2 ? 420 : 600)
    setMusicPlaying(true)
  }

  const likePost = (id: number) => setCommunityFeed(posts => posts.map(post => post.id === id ? { ...post, mine: !post.mine, likes: post.likes + (post.mine ? -1 : 1) } : post))

  const installApp = async () => {
    if (!installPrompt) {
      setToast('افتح المتصفح واختر "إضافة إلى الشاشة الرئيسية"')
      return
    }
    await installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
  }

  const nav = [
    { id: 'home' as Tab, label: 'الرئيسية', icon: Home },
    { id: 'community' as Tab, label: 'المجتمع', icon: Users },
    { id: 'workouts' as Tab, label: 'تمارين', icon: Dumbbell },
    { id: 'schedule' as Tab, label: 'جدول', icon: CalendarDays },
    { id: 'profile' as Tab, label: 'حسابي', icon: User },
  ]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><Activity size={24}/></div><span>FitMaster</span></div>
        <nav>
          {nav.map(item => <button key={item.id} className={tab === item.id ? 'active' : ''} onClick={() => setTab(item.id)}><item.icon size={20}/><span>{item.label}</span></button>)}
        </nav>
        <button className="settings"><Settings size={20}/><span>الإعدادات</span></button>
      </aside>

      <main>
        <header>
          <div><p className="eyebrow">الثلاثاء، 29 ديسمبر</p><h1>{tab === 'home' ? 'صباح الخير، أحمد 👋' : nav.find(n => n.id === tab)?.label}</h1></div>
          <div className="header-actions">
            <button className="icon-button search-button" aria-label="بحث"><Search size={20}/></button>
            {installPrompt && <button className="install-button" onClick={installApp}><Plus size={16}/> تثبيت</button>}
            <button className="icon-button" onClick={enableNotifications} aria-label="الإشعارات"><Bell size={20}/>{notificationEnabled && <i/>}</button>
            <div className="avatar">أح</div>
          </div>
        </header>

        {tab === 'home' && (
          <div className="content">
            <section className="hero-card" style={{ backgroundImage: `linear-gradient(90deg, rgba(11,21,18,.92) 0%, rgba(11,21,18,.38) 70%), url(${selectedWorkout.image})` }}>
              <div className="hero-copy">
                <span className="pill"><Flame size={14}/> تمرين اليوم</span>
                <h2>{selectedWorkout.title}</h2>
                <p>{selectedWorkout.duration} دقيقة <b>•</b> {selectedWorkout.kcal} سعرة <b>•</b> مستوى {selectedWorkout.level}</p>
                <button className="primary" onClick={() => startWorkout()}><Play size={18} fill="currentColor"/> ابدأ التمرين</button>
              </div>
              {running && <div className="timer"><div><span>{time}</span><small>الوقت المتبقي</small></div><button onClick={() => setRunning(false)}><X size={18}/></button></div>}
            </section>

            <section className="stats-grid">
              <article className="stat-card"><div className="stat-icon lime"><Dumbbell size={20}/></div><div><span>تمارين مكتملة</span><strong>{completed}<small>/ 5</small></strong></div><div className="progress"><i style={{width:`${Math.min(completed/5*100,100)}%`}}/></div></article>
              <article className="stat-card"><div className="stat-icon orange"><Footprints size={20}/></div><div><span>الخطوات</span><strong>8,742<small> خطوة</small></strong></div><div className="mini-bars">{[55,72,45,88,68,92,74].map((h,i)=><i key={i} style={{height:`${h}%`}}/>)}</div></article>
              <article className="stat-card"><div className="stat-icon blue"><Droplets size={20}/></div><div><span>الماء</span><strong>{water}<small>/ 8 أكواب</small></strong></div><button className="add-water" onClick={() => setWater(v => Math.min(v+1,8))}><Plus size={16}/></button></article>
              <article className="stat-card"><div className="stat-icon red"><HeartPulse size={20}/></div><div><span>معدل نبضات القلب</span><strong>72<small> نبضة/د</small></strong></div><div className="pulse-line"><svg viewBox="0 0 100 28"><path d="M0 20 L18 20 L25 8 L32 24 L40 15 L48 20 L60 20 L68 6 L76 23 L84 20 L100 20"/></svg></div></article>
            </section>

            <section className="focus-grid">
              <article className="motivation-card">
                <div className="motivation-copy"><span><Zap size={14}/> تحفيز اليوم</span><h2>لا تتوقف حتى<br/>تفتخر بنفسك.</h2><p>كل تكرار يقربك من النسخة الأقوى منك.</p></div>
                <div className="level-ring"><div><strong>25</strong><small>المستوى</small></div></div>
              </article>
              <article className="music-card">
                <div className="music-top"><div className="music-icon"><Music2 size={21}/></div><div><span>ليست تمارينك</span><strong>{['نبض القوة','ضربة الإيقاع','تركيز عالي'][track]}</strong></div><button onClick={toggleMusic} className="music-toggle">{musicPlaying?<Pause size={18} fill="currentColor"/>:<Play size={18} fill="currentColor"/>}</button></div>
                <div className="track-row">{['قوة','إيقاع','تركيز'].map((name,i)=><button key={name} className={track===i?'active':''} onClick={()=>{if(musicPlaying)stopMusic();setTrack(i)}}>{name}</button>)}</div>
                <div className="equalizer">{[38,68,48,82,58,72,44,64].map((h,i)=><i key={i} className={musicPlaying?'playing':''} style={{height:`${h}%`,animationDelay:`${i*.08}s`}}/> )}</div>
              </article>
            </section>

            <section className="section-head"><div><h2>تمارين مقترحة لك</h2><p>وفقاً لأهدافك ومستوى نشاطك</p></div><button onClick={() => setTab('workouts')}>عرض الكل <ChevronLeft size={16}/></button></section>
            <div className="workout-grid">
              {workouts.map(workout => (
                <article className="workout-card" key={workout.id}>
                  <div className="workout-image" style={{backgroundImage:`url(${workout.image})`}}><span>{workout.type}</span><button onClick={() => startWorkout(workout)}><Play size={17} fill="currentColor"/></button></div>
                  <div className="workout-info"><h3>{workout.title}</h3><p><Timer size={14}/> {workout.duration} دقيقة <b>•</b> <Flame size={14}/> {workout.kcal} سعرة</p></div>
                </article>
              ))}
            </div>
          </div>
        )}

        {tab === 'community' && (
          <div className="content community-layout">
            <section className="community-feed">
              <div className="community-tabs"><button className="active">لك</button><button>المتابعون</button><button>التحديات</button></div>
              {communityFeed.map(post => (
                <article className="post-card" key={post.id}>
                  <div className="post-head"><div className="avatar">{post.name.slice(0,1)}</div><div><strong>{post.name}</strong><small>منذ ساعتين</small></div><button><Bookmark size={18}/></button></div>
                  <div className="post-visual" style={{backgroundImage:`linear-gradient(120deg,rgba(7,12,10,.88),rgba(7,12,10,.22)),url('/images/community.jpg')`,backgroundSize:'cover',backgroundPosition:'center'}}><div className="post-silhouette"><Activity size={76}/></div><h2>{post.text}</h2></div>
                  <div className="post-actions"><button className={post.mine?'liked':''} onClick={()=>likePost(post.id)}><Heart size={19} fill={post.mine?'currentColor':'none'}/>{post.likes}</button><button><MessageCircle size={19}/>{post.comments}</button><button><Share2 size={18}/></button></div>
                </article>
              ))}
            </section>
            <aside className="community-side">
              <div className="challenge-card"><span>تحدي الأسبوع</span><h3>100 تمرين قبل الأحد</h3><div className="challenge-progress"><i style={{width:'68%'}}/></div><p>68 / 100 نقطة <b>حقق 32 نقطة</b></p></div>
              <div className="leader-card"><h3>لوحة المتصدرين</h3>{[['1','يوسف','2480'],['2','سارة','2310'],['3','أحمد','2186']].map(r=><div key={r[0]}><span>{r[0]}</span><div className="avatar mini">{r[1].slice(0,1)}</div><strong>{r[1]}</strong><b>{r[2]} XP</b></div>)}</div>
            </aside>
          </div>
        )}

        {tab === 'workouts' && (
          <div className="content page-grid">
            {workouts.map(workout => <article className="workout-card large" key={workout.id}><div className="workout-image" style={{backgroundImage:`url(${workout.image})`}}><span>{workout.type}</span><button onClick={() => startWorkout(workout)}><Play size={18} fill="currentColor"/></button></div><div className="workout-info"><h3>{workout.title}</h3><p>{workout.duration} دقيقة • {workout.kcal} سعرة • {workout.level}</p><button className="outline" onClick={() => { setSelectedWorkout(workout); startWorkout(workout) }}>ابدأ الآن</button></div></article>)}
          </div>
        )}

        {tab === 'schedule' && (
          <div className="content schedule-layout">
            <section className="calendar-card"><div className="calendar-head"><button>‹</button><h3>ديسمبر 2026</h3><button>›</button></div><div className="week">{['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'].map(d=><span key={d}>{d}</span>)}</div><div className="days">{Array.from({length:31},(_,i)=><button key={i} className={i+1===29?'today':i+1===30?'event':''}>{i+1}</button>)}</div></section>
            <section className="today-plan"><h3>خطط اليوم</h3>{[{t:'07:30',n:'تمرين الصباح',c:'lime'},{t:'13:00',n:'شرب الماء',c:'blue'},{t:'18:30',n:'تمرين القوة',c:'orange'}].map(x=><div className="plan-item" key={x.t}><span className={x.c}/><div><small>{x.t}</small><strong>{x.n}</strong></div><button><Check size={16}/></button></div>)}</section>
          </div>
        )}

        {tab === 'profile' && (
          <div className="content profile-grid">
            <section className="profile-card"><div className="avatar large">أح</div><h2>أحمد محمد</h2><p>عضو منذ ديسمبر 2026</p><div className="profile-stats"><div><strong>{completed}</strong><span>تمارين</span></div><div><strong>12</strong><span>سلسلة أيام</span></div><div><strong>76</strong><span>كيلوغرام</span></div></div></section>
            <section className="settings-card"><h3>الإعدادات</h3><button onClick={enableNotifications}><Bell size={18}/><span>الإشعارات</span><i className={notificationEnabled?'toggle on':'toggle'}><b/></i></button><button onClick={()=>setSound(v=>!v)}>{sound?<Volume2 size={18}/>:<VolumeX size={18}/>}<span>صوت التنبيه</span><i className={sound?'toggle on':'toggle'}><b/></i></button><button><Moon size={18}/><span>الوضع الليلي</span><i className="toggle on"><b/></i></button><button><Trophy size={18}/><span>الإنجازات</span><ChevronLeft size={18}/></button><button onClick={()=>window.open('https://github.com/ghm830153-hub/fitness-arabic-app/releases','_blank')}><Dumbbell size={18}/><span>تحميل APK أندرويد</span><ChevronLeft size={18}/></button></section>
          </div>
        )}
      </main>

      <nav className="bottom-nav">{nav.map(item=><button key={item.id} className={tab===item.id?'active':''} onClick={()=>setTab(item.id)}><item.icon size={21}/><span>{item.label}</span></button>)}</nav>
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}

export default App
