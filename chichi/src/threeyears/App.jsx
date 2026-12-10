import { Router, Route, Switch, Redirect } from 'wouter'
import { useHashLocation } from 'wouter/use-hash-location'
import { useHearts } from './store/useHearts'
import TopBar from './components/TopBar.jsx'
import BottomNav from './components/BottomNav.jsx'
import Invite from './pages/Invite.jsx'
import WelcomeBack from './pages/WelcomeBack.jsx'
import Missions from './pages/Missions.jsx'
import MissionPage from './pages/MissionPage.jsx'
import Shop from './pages/Shop.jsx'
import Coupons from './pages/Coupons.jsx'
import Admin from './pages/Admin.jsx'

/** Hash routing (#/missions) so /3years/ works on any static host. */
export default function App() {
  const accepted = useHearts((s) => s.accepted)

  return (
    <Router hook={useHashLocation}>
      <Switch>
        <Route path="/">{accepted ? <WelcomeBack /> : <Invite />}</Route>
        <Route path="/invite" component={Invite} />
        <Route path="/admin" component={Admin} />
        <Route>
          {!accepted ? (
            <Redirect to="/" />
          ) : (
            <>
              <TopBar />
              <Switch>
                <Route path="/missions" component={Missions} />
                <Route path="/mission/:id" component={MissionPage} />
                <Route path="/shop" component={Shop} />
                <Route path="/coupons" component={Coupons} />
                <Route>
                  <Redirect to="/missions" />
                </Route>
              </Switch>
              <BottomNav />
            </>
          )}
        </Route>
      </Switch>
    </Router>
  )
}
