import { Link } from 'react-router-dom'
import { Notice, Skeleton } from '../components/Notice'
import { SlipLine, Slip } from '../components/Slip'
import { VisitList } from '../components/VisitList'
import { useHistory } from '../hooks/useHistory'
import { useAuthStore } from '../store/authStore'

export function Profile() {
  const { user, isAuthenticated, logout } = useAuthStore()
  const { visits, stats, loading, failed, reload } = useHistory()

  if (!isAuthenticated || !user) {
    return (
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6 text-3xl font-semibold text-text">Profile</h1>
        <Notice title="You're not signed in" text="Sign in to see your level and the places you've been.">
          <Link to="/login" className="btn btn-primary">Sign in</Link>
          <Link to="/register" className="btn btn-outline">Create account</Link>
        </Notice>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="break-words text-3xl font-semibold text-text">@{user.username}</h1>
      <p className="mt-2 break-all text-text-muted">{user.email}</p>

      <div className="mt-6">
        {loading ? (
          <Skeleton label="Loading your profile" />
        ) : failed ? (
          <Notice alert title="Couldn't load your profile" text="Check your connection, then try again.">
            <button type="button" onClick={reload} className="btn btn-primary">Try again</button>
          </Notice>
        ) : (
          <>
            {stats && (
              <Slip>
                <dl>
                  <SlipLine label="Level">{stats.level}, {stats.lifetimeXp} XP</SlipLine>
                  <SlipLine label="Visits">{stats.totalVisits}</SlipLine>
                  <SlipLine label="Cuisines tried">{stats.cuisinesTried}</SlipLine>
                  <SlipLine label="Would go back">{stats.wouldReturnCount}</SlipLine>
                </dl>
              </Slip>
            )}
            <h2 className="mb-3 mt-8 text-xl font-semibold text-text">Last places</h2>
            {visits.length === 0 ? (
              <p className="text-text-muted">None yet. Mark a restaurant as visited and it's listed here.</p>
            ) : (
              <VisitList visits={visits.slice(0, 5)} />
            )}
          </>
        )}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/onboarding" className="btn btn-outline">Set my usual choices</Link>
        <Link to="/post" className="btn btn-outline">Write a review</Link>
        <button type="button" onClick={logout} className="btn btn-quiet">Sign out</button>
      </div>
    </div>
  )
}
