import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="card">
      <h1>الصفحة مش موجودة</h1>
      <p className="muted">يمكن اللينك قديم أو فيه غلطة.</p>
      <div className="row">
        <Link className="btn btn-primary" to="/">الرئيسية</Link>
        <Link className="btn" to="/lab">المعمل 3D</Link>
      </div>
    </div>
  )
}
