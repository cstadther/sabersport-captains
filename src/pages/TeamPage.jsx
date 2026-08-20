import React, { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import ApiService from '../services/api'

// dyad is being deprecated - the API still returns it, we just don't display it
const DISPLAY_WEAPONS = ['rey', 'ren', 'tano']
const RANK_ORDER = ['A', 'B', 'C', 'D', 'E', 'U']

const rankSortValue = (ranks, weapon) => {
  const rank = ranks?.find((r) => r.type === weapon)
  const index = RANK_ORDER.indexOf(rank?.rank)
  return index === -1 ? RANK_ORDER.length : index
}

const formatRank = (ranks, weapon) => {
  const rank = ranks?.find((r) => r.type === weapon)
  const letter = rank?.rank || 'U'
  const year = (letter !== 'U' && rank?.earned) ? String(new Date(rank.earned).getFullYear()).slice(-2) : ''
  return `${letter}${year}`
}

const formatLastTournament = (lastTournament) => {
  if (!lastTournament) return '—'
  const date = lastTournament.date ? new Date(lastTournament.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : ''
  return `${lastTournament.title || 'Tournament'}${date ? ` (${date})` : ''}`
}

const COLUMNS = [
  { key: 'name', label: 'Name', value: (m) => `${m.last_name || ''} ${m.first_name || ''}`.trim().toLowerCase() },
  { key: 'rey', label: 'Rey', value: (m) => rankSortValue(m.ranks, 'rey') },
  { key: 'ren', label: 'Ren', value: (m) => rankSortValue(m.ranks, 'ren') },
  { key: 'tano', label: 'Tano', value: (m) => rankSortValue(m.ranks, 'tano') },
  { key: 'tournaments_attended', label: 'Tournaments Attended', value: (m) => m.tournaments_attended ?? 0 },
  { key: 'tournaments_won', label: 'Tournaments Won', value: (m) => m.tournaments_won ?? 0 },
  { key: 'top_3_finishes', label: 'Top 3 Finishes', value: (m) => m.top_3_finishes ?? 0 },
  { key: 'last_tournament', label: 'Last Tournament', value: (m) => m.last_tournament?.date || '' }
]

// matches the server's default roster ordering: best rey rank first, then ren, then tano
const defaultCompare = (a, b) =>
  rankSortValue(a.ranks, 'rey') - rankSortValue(b.ranks, 'rey') ||
  rankSortValue(a.ranks, 'ren') - rankSortValue(b.ranks, 'ren') ||
  rankSortValue(a.ranks, 'tano') - rankSortValue(b.ranks, 'tano')

const TeamPage = () => {
  const { teamId } = useParams()
  const [team, setTeam] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sort, setSort] = useState(null) // { key, direction } | null = default rey/ren/tano sort

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        setLoading(true)
        setError('')
        setSort(null)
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

  const sortedRoster = useMemo(() => {
    if (!team?.roster) return []
    if (!sort) return [...team.roster].sort(defaultCompare)

    const column = COLUMNS.find((c) => c.key === sort.key)
    const direction = sort.direction === 'asc' ? 1 : -1
    return [...team.roster].sort((a, b) => {
      const va = column.value(a)
      const vb = column.value(b)
      if (va < vb) return -1 * direction
      if (va > vb) return 1 * direction
      return 0
    })
  }, [team, sort])

  const handleSort = (key) => {
    setSort((current) => {
      if (current?.key === key) {
        return { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
      }
      return { key, direction: 'asc' }
    })
  }

  if (loading) return <div className="loading-message">Loading team...</div>
  if (error) return <div className="section container"><div className="error-text">{error}</div></div>
  if (!team) return null

  return (
    <section className="section">
      <div className="container">
        <h1 className="page-title">{team.name}</h1>
        {team.description && <p style={{ textAlign: 'center', marginBottom: '2rem' }}>{team.description}</p>}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3>Roster</h3>
            <button className="btn btn-secondary" onClick={() => setSort(null)} disabled={!sort}>
              Default Sort
            </button>
          </div>
          {(!team.roster || team.roster.length === 0) ? (
            <div className="empty-message">This team has no claimed competitors yet.</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  {COLUMNS.map((column) => (
                    <th key={column.key} onClick={() => handleSort(column.key)} className="sortable-header">
                      {column.label}{sort?.key === column.key ? (sort.direction === 'asc' ? ' ▲' : ' ▼') : ''}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sortedRoster.map((member) => (
                  <tr key={member.id}>
                    <td>{member.first_name} {member.last_name}</td>
                    {DISPLAY_WEAPONS.map((weapon) => (
                      <td key={weapon}>{formatRank(member.ranks, weapon)}</td>
                    ))}
                    <td>{member.tournaments_attended ?? 0}</td>
                    <td>{member.tournaments_won ?? 0}</td>
                    <td>{member.top_3_finishes ?? 0}</td>
                    <td>{formatLastTournament(member.last_tournament)}</td>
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
