import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import ApiService from '../services/api'

const TeamPage = () => {
  const { teamId } = useParams()
  const [team, setTeam] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        setLoading(true)
        setError('')
        const data = await ApiService.getTeamPublic(teamId)
        setTeam(data)
      } catch (e) {
        console.error('Failed to load team:', e)
        setError(e.status === 404 ? 'Team not found.' : 'Failed to load team. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    fetchTeam()
  }, [teamId])

  if (loading) return <div className="loading-message">Loading team...</div>
  if (error) return <div className="section container"><div className="error-text">{error}</div></div>
  if (!team) return null

  return (
    <section className="section">
      <div className="container">
        <h1 className="page-title">{team.name}</h1>
        {team.description && <p style={{ textAlign: 'center', marginBottom: '2rem' }}>{team.description}</p>}
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Roster</h3>
          {(!team.roster || team.roster.length === 0) ? (
            <div className="empty-message">This team has no claimed competitors yet.</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                </tr>
              </thead>
              <tbody>
                {team.roster.map((member) => (
                  <tr key={member.id}>
                    <td>{member.first_name} {member.last_name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  )
}

export default TeamPage
