import { useState } from 'react'
import { EXPERIMENTS } from '../data/experiments.js'

const SAMPLE_STUDENTS = [
  { id: 's1', name: 'منة الله أحمد', grade: 'الثالث الإعدادي', group: 'أ', done: 6, avg: 82 },
  { id: 's2', name: 'يوسف محمود', grade: 'الثالث الإعدادي', group: 'أ', done: 4, avg: 74 },
  { id: 's3', name: 'سلمى عادل', grade: 'الثالث الإعدادي', group: 'أ', done: 8, avg: 91 },
  { id: 's4', name: 'أحمد طارق', grade: 'الثالث الإعدادي', group: 'ب', done: 2, avg: 61 },
  { id: 's5', name: 'نور الهدى', grade: 'الثالث الإعدادي', group: 'ب', done: 5, avg: 78 },
]

export default function Teacher() {
  const [groups, setGroups] = useState([
    { id: 'g1', name: 'أ', members: ['منة الله أحمد', 'يوسف محمود', 'سلمى عادل'] },
    { id: 'g2', name: 'ب', members: ['أحمد طارق', 'نور الهدى'] },
  ])
  const [assignments, setAssignments] = useState([
    { id: 'a1', group: 'أ', experiment: 'فصل الرمل عن الماء بالترشيح', deadline: '2026-12-20' },
  ])
  const [groupName, setGroupName] = useState('')
  const [expId, setExpId] = useState(EXPERIMENTS[0].id)
  const [deadline, setDeadline] = useState('')
  const [targetGroup, setTargetGroup] = useState('أ')

  const addGroup = () => {
    if (!groupName.trim()) return
    setGroups((g) => [...g, { id: 'g' + Date.now(), name: groupName.trim(), members: [] }])
    setGroupName('')
  }

  const assign = () => {
    const exp = EXPERIMENTS.find((e) => e.id === expId)
    if (!exp || !deadline) return
    setAssignments((a) => [...a, { id: 'a' + Date.now(), group: targetGroup, experiment: exp.title, deadline }])
  }

  return (
    <>
      <h1>لوحة المدرس</h1>
      <p className="muted">
        نسخة تجريبية ببيانات طلاب وهمية، لأن مفيش خادم تسجيل دخول في النسخة الأولى. التعديلات هنا بتفضل في الصفحة بس ومش
        بتتحفظ على السيرفر.
      </p>

      <div className="grid grid-2">
        <div className="card">
          <h3>المجموعات</h3>
          <div className="row">
            <input type="text" placeholder="اسم مجموعة جديدة" value={groupName} onChange={(e) => setGroupName(e.target.value)} />
            <button className="btn btn-sm btn-primary" onClick={addGroup}>أضف</button>
          </div>
          <ul className="list" style={{ marginTop: '0.6rem', fontSize: '0.9rem' }}>
            {groups.map((g) => (
              <li key={g.id}><strong>{g.name}</strong> — {g.members.length} طالب</li>
            ))}
          </ul>
        </div>

        <div className="card">
          <h3>إسناد تجربة</h3>
          <label>المجموعة</label>
          <select value={targetGroup} onChange={(e) => setTargetGroup(e.target.value)}>
            {groups.map((g) => <option key={g.id} value={g.name}>{g.name}</option>)}
          </select>
          <label style={{ marginTop: '0.5rem' }}>التجربة</label>
          <select value={expId} onChange={(e) => setExpId(e.target.value)}>
            {EXPERIMENTS.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
          </select>
          <label style={{ marginTop: '0.5rem' }}>آخر موعد</label>
          <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          <button className="btn btn-sm btn-primary" style={{ marginTop: '0.6rem' }} onClick={assign} disabled={!deadline}>
            أسند التجربة
          </button>
        </div>
      </div>

      <div className="section-head"><h2>الواجبات المسندة</h2></div>
      <div className="card scroll-x">
        <table className="table">
          <thead><tr><th>المجموعة</th><th>التجربة</th><th>آخر موعد</th></tr></thead>
          <tbody>
            {assignments.map((a) => (
              <tr key={a.id}><td>{a.group}</td><td>{a.experiment}</td><td>{a.deadline}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="section-head"><h2>تقدم الطلاب</h2></div>
      <div className="card scroll-x">
        <table className="table">
          <thead><tr><th>الطالب</th><th>الصف</th><th>المجموعة</th><th>تجارب مكتملة</th><th>متوسط الاختبارات</th></tr></thead>
          <tbody>
            {SAMPLE_STUDENTS.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.grade}</td>
                <td>{s.group}</td>
                <td>{s.done} / {EXPERIMENTS.length}</td>
                <td>{s.avg}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
