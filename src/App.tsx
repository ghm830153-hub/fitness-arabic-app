import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Bell, CalendarDays, ChevronLeft, Dumbbell, Flame, Footprints,
  HeartPulse, Home, Play, Plus, Settings, Timer, Trophy, User,
  Activity, Droplets, Moon, Volume2, VolumeX, Check, X
} from 'lucide-react'
import './App.css'

type Tab = 'home' | 'workouts' | 'schedule' | 'profile'

const workouts = [
  { id: 1, title: 'تمرين القوة الكامل', type: 'قوة', duration: 45, kcal: 420, level: 'متوسط', image: '/workout-strength.svg' },
  { id: 2, title: 'يوغا الصباح', type: 'مرونة', duration: 25, kcal: 180, level: 'مبتدئ', image: '/workout-yoga.svg' },
  { id: 3, title: 'كارديو وحرق دهون', type: 'كارديو', duration: 30, kcal: 350, level: 'قوي', image: '/workout-cardio.svg' },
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
  const intervalRef = useRef<number | null>(null)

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

  const nav = [
    { id: 'home' as Tab, label: 'الرئيسية', icon: Home },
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
            <section className="settings-card"><h3>الإعدادات</h3><button onClick={enableNotifications}><Bell size={18}/><span>الإشعارات</span><i className={notificationEnabled?'toggle on':'toggle'}><b/></i></button><button onClick={()=>setSound(v=>!v)}>{sound?<Volume2 size={18}/>:<VolumeX size={18}/>}<span>صوت التنبيه</span><i className={sound?'toggle on':'toggle'}><b/></i></button><button><Moon size={18}/><span>الوضع الليلي</span><i className="toggle on"><b/></i></button><button><Trophy size={18}/><span>الإنجازات</span><ChevronLeft size={18}/></button></section>
          </div>
        )}
      </main>

      <nav className="bottom-nav">{nav.map(item=><button key={item.id} className={tab===item.id?'active':''} onClick={()=>setTab(item.id)}><item.icon size={21}/><span>{item.label}</span></button>)}</nav>
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}

export default App
