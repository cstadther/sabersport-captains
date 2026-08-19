import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ApiService from '../services/api'

const RankingPage = () => {
  const [rankings, setRankings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchRankings = async () => {
      try {
        const data = await ApiService.getTeamRanking()
        setRankings(data)
      } catch (e) {
        console.error('Failed to load team rankings:', e)
        setError('Failed to load team rankings. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    fetchRankings()
  }, [])

  return (
    <section className="section">
      <div className="container">
        <h1 className="page-title">Team Rankings</h1>
        {loading && <div className="loading-message">Loading rankings...</div>}
        {error && <div className="error-text">{error}</div>}
        {!loading && !error && (
          rankings.length === 0 ? (
            <div className="empty-message">No teams have been created yet.</div>
          ) : (
            <div className="card">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Team</th>
                    <th>Roster Size</th>
                    <th>Honor</th>
                  </tr>
                </thead>
                <tbody>
                  {rankings.map((team, index) => (
                    <tr key={team.id}>
                      <td>{index + 1}</td>
                      <td><Link to={`/team/${team.id}`}>{team.name}</Link></td>
                      <td>{team.roster_size}</td>
                      <td>{team.honor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>
    </section>
  )
}

export default RankingPage
