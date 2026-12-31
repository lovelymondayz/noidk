import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { SiteNav } from './components/layout/SiteNav'
import { Home } from './pages/Home'
import { Spin } from './pages/Spin'
import { Discover } from './pages/Discover'
import { Activity } from './pages/Activity'
import { Profile } from './pages/Profile'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { RestaurantDetail } from './pages/RestaurantDetail'
import { DontMakeMeChoose } from './pages/DontMakeMeChoose'
import { PostCreation } from './pages/PostCreation'
import { Search } from './pages/Search'
import { Onboarding } from './pages/Onboarding'
import NotFound from './pages/NotFound'

function App() {
  return (
    <BrowserRouter>
      <a href="#main" className="skip btn btn-primary sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50">
        Skip to content
      </a>
      <SiteNav />
      {/* The bottom bar covers the page on phones, so leave room for it. */}
      <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-4 pb-24 pt-4 focus:outline-none focus-visible:ring-0 md:px-8 md:pb-12 md:pt-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/spin" element={<Spin />} />
          <Route path="/discover" element={<Discover />} />
          <Route path="/activity" element={<Activity />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/restaurants/:id" element={<RestaurantDetail />} />
          <Route path="/dont-make-me-choose" element={<DontMakeMeChoose />} />
          <Route path="/post" element={<PostCreation />} />
          <Route path="/search" element={<Search />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}

export default App
