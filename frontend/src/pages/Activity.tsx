import { Link } from 'react-router-dom'
import { Notice, Skeleton } from '../components/Notice'
import { VisitList } from '../components/VisitList'
import { useHistory } from '../hooks/useHistory'
import { useSignedIn } from '../store/authStore'

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

export function Activity() {
  const signedIn = useSignedIn()
  const { visits, stats, loading, failed, reload } = useHistory()

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-semibold text-text">Where you've eaten</h1>
      {signedIn && stats && !loading && stats.totalVisits > 0 && (
        <p className="mt-2 text-text-muted">
          {plural(stats.totalVisits, 'visit')}, {plural(stats.cuisinesTried, 'cuisine')}. You'd go back to {stats.wouldReturnCount} of them.
        </p>
      )}

      <div className="mt-6">
        {!signedIn ? (
          <Notice title="Sign in to see your visits" text="The list belongs to your account. Picking a place works without one.">
            <Link to="/login" className="btn btn-primary">Sign in</Link>
            <Link to="/register" className="btn btn-outline">Create account</Link>
          </Notice>
        ) : loading ? (
          <Skeleton label="Loading your visits" />
        ) : failed ? (
          <Notice alert title="Couldn't load your visits" text="Check your connection, then try again.">
            <button type="button" onClick={reload} className="btn btn-primary">Try again</button>
          </Notice>
        ) : visits.length === 0 ? (
          <Notice title="No visits yet" text="Get a pick, eat there, then mark the restaurant as visited.">
            <Link to="/spin" className="btn btn-primary">Get a pick</Link>
          </Notice>
        ) : (
          <VisitList visits={visits} />
        )}
      </div>
    </div>
  )
}
