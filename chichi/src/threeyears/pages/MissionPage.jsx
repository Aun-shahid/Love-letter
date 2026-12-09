import { Redirect, useParams } from 'wouter'
import { getMission } from '../data/missions'
import MissionView from '../components/mission/MissionView.jsx'

export default function MissionPage() {
  const { id } = useParams()
  const mission = getMission(id)
  if (!mission) return <Redirect to="/missions" />

  return (
    <main className="page">
      <MissionView key={mission.id} mission={mission} />
    </main>
  )
}
