import { Link } from 'react-router-dom'
import { Slip } from '../components/Slip'

export default function NotFound() {
  return (
    <Slip className="mx-auto mt-6 max-w-md">
      <h1 className="text-3xl font-semibold text-text">Not on the menu</h1>
      <p className="mt-2 text-text-muted">This page doesn't exist. The address may be mistyped, or the page has moved.</p>
      <Link to="/" className="btn btn-primary mt-6">Back to the pad</Link>
    </Slip>
  )
}
