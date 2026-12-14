import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CHEMICALS } from '../data/chemicals.js'
import { EQUIPMENT } from '../data/equipment.js'
import { EXPERIMENTS } from '../data/experiments.js'
import { RULES } from '../simulation/reactions.js'
import { useLab } from '../state/LabProvider.jsx'
import { describeContainer } from '../simulation/engine.js'

const INTRO = 'أهلًا! أنا مساعد المعمل. اسألني عن مادة كيميائية، أداة، أو تفاعل، وأنا هجاوب من قاعدة المعمل التعليمية. لو مش لاقي إجابة متحققة هقولك إني مش عارف بدل ما أختلق.'

export function answer(q, lab) {
  const text = q.trim()
  if (!text) return 'اكتب سؤالك الأول.'
  const low = text.toLowerCase()

  const chem = CHEMICALS.find((c) => text.includes(c.ar) || low.includes(c.en.toLowerCase()) || text.includes(c.formula))
  if (chem) {
    return chem.ar + ' (' + chem.formula + ')\nالحالة: ' + (chem.state === 'solid' ? 'صلب' : 'سائل') +
      (chem.ph != null ? ' • pH ≈ ' + chem.ph : '') + '\nالخصائص: ' + chem.properties +
      '\nالسلامة: ' + chem.safety + '\nالتخزين: ' + chem.storage
  }

  const eq = EQUIPMENT.find((e) => text.includes(e.ar) || low.includes(e.en.toLowerCase()))
  if (eq) return eq.ar + ' (' + eq.en + ')\n' + eq.desc + '\nالاستخدام: ' + eq.use + '\nسلامة: ' + eq.safety

  const exp = EXPERIMENTS.find((e) => text.includes(e.title) || text.includes(e.topic))
  if (exp) return 'تجربة «' + exp.title + '»\nالهدف: ' + exp.objective + '\nالمعادلة: ' + exp.equation + '\nتقدر تفتحها وتعملها خطوة خطوة من صفحة التجربة.'

  if (text.includes('تعادل')) {
    const r = RULES.find((x) => x.id === 'neutralization_hcl_naoh')
    return r.name + ': ' + r.equation + '\n' + r.explanation
  }
  if (text.includes('ترسيب') || text.includes('راسب')) {
    return 'تفاعلات الترسيب المتاحة:\n' + RULES.filter((r) => r.kind === 'precipitation').map((r) => '• ' + r.name + ': ' + r.equation).join('\n')
  }
  if (text.includes('غاز') || text.includes('فقاعات')) {
    return 'التفاعلات اللي بتنتج غاز:\n' + RULES.filter((r) => r.gas).map((r) => '• ' + r.equation + ' (غاز ' + r.gas + ')').join('\n')
  }

  if (text.includes('اللي في إيدي') || text.includes('الإناء') || text.includes('أعمل إيه')) {
    if (!lab.held) return 'إيدك فاضية دلوقتي. روح لرف الأدوات على الطاولة وخُد كأس أو دورق (اضغط E)، وبعدين قرّب من زجاجة كيماويات واضغط E تحط فيها كمية.'
    const c = lab.held
    const next = !c.volume && !Object.keys(c.solids).length
      ? 'الإناء فاضي: ضيف مادة من زجاجة على الرف.'
      : c.gas
      ? 'فيه غاز ' + c.gas + ' متصاعد. لو عايز تثبته، ضيف ماء الجير.'
      : c.temp >= 80
      ? 'المحلول سخن. لو كملت تسخين، الماء هيتبخر والبلورات هتظهر في القاع.'
      : 'تقدر تسخّن على الموقد، تقيس pH بجهاز القياس، أو تسكب في إناء تاني على الطاولة.'
    return 'اللي في إيدك: ' + describeContainer(c) + '.\n' + next
  }

  return 'مش عارف الإجابة دي من قاعدة المعمل المتاحة عندي، ومش هخترع معلومة. جرّب تسأل عن مادة موجودة في الخزانة، أداة من المكتبة، أو اسم تجربة.'
}

export default function Assistant() {
  const { lab } = useLab()
  const [messages, setMessages] = useState([{ from: 'bot', text: INTRO }])
  const [q, setQ] = useState('')
  const listRef = useRef(null)

  const send = () => {
    if (!q.trim()) return
    const question = q
    setQ('')
    setMessages((m) => [...m, { from: 'me', text: question }, { from: 'bot', text: answer(question, lab) }])
    setTimeout(() => {
      if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight
    }, 30)
  }

  return (
    <>
      <h1>مساعد المعمل الذكي</h1>
      <p className="muted">
        المساعد ده شغال بقواعد محلية جوه الصفحة، من غير أي مفتاح API، وبيقرأ حالة الإناء اللي في إيدك في المعمل. بيجاوب من
        بيانات المواد والأدوات والتجارب وقواعد التفاعل بس.
      </p>
      <div className="card">
        <div className="chat" ref={listRef}>
          {messages.map((m, i) => (
            <div key={i} className={'msg ' + (m.from === 'me' ? 'me' : 'bot')}>{m.text}</div>
          ))}
        </div>
        <div className="row" style={{ marginTop: '0.6rem' }}>
          <input
            type="text"
            placeholder="مثال: إيه هي كبريتات النحاس؟ / اللي في إيدي أعمل بيه إيه؟"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') send() }}
            style={{ flex: 1 }}
          />
          <button className="btn btn-primary" onClick={send}>اسأل</button>
        </div>
        <div className="row" style={{ marginTop: '0.5rem' }}>
          <Link className="btn btn-sm btn-ghost" to="/lab">افتح المعمل</Link>
          <Link className="btn btn-sm btn-ghost" to="/chemicals">خزانة المواد</Link>
          <Link className="btn btn-sm btn-ghost" to="/safety">مركز السلامة</Link>
        </div>
      </div>
    </>
  )
}
