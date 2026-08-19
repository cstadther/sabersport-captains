import React, { useEffect, useState } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import ApiService from '../services/api'

const RequestAccessForm = () => {
  const { getAccessTokenSilently } = useAuth0()
  const [mode, setMode] = useState('new') // 'new' or 'existing'
  const [requesterName, setRequesterName] = useState('')
  const [contactInfo, setContactInfo] = useState('')
  const [teamName, setTeamName] = useState('')
  const [teamId, setTeamId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!requesterName.trim()) {
      setError('Please enter your name.')
      return
    }
    if (mode === 'new' && !teamName.trim()) {
      setError('Please enter a team name.')
      return
    }
    if (mode === 'existing' && !teamId.trim()) {
      setError('Please enter the team ID you are requesting.')
      return
    }

    setLoading(true)
    try {
      const body = {
        requester_name: requesterName.trim(),
        contact_info: contactInfo.trim()
      }
      if (mode === 'new') {
        body.new_team_name = teamName.trim()
      } else {
        body.team_id = teamId.trim()
      }

      await ApiService.requestCaptainAccess(body, getAccessTokenSilently)
      setSubmitted(true)
    } catch (e) {
      console.error('Failed to submit captain request:', e)
      setError('Failed to submit your request. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="card">
        <h3>Request Submitted</h3>
        <p>An admin will review your request. You&apos;ll be notified by email once it&apos;s approved.</p>
      </div>
    )
  }

  return (
    <div className="card">
      <h3 style={{ marginBottom: '1rem' }}>Request Team Captain Access</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="requesterName">Your Name</label>
          <input id="requesterName" type="text" value={requesterName} onChange={(e) => setRequesterName(e.target.value)} />
        </div>
        <div className="form-group">
          <label htmlFor="contactInfo">Contact Info</label>
          <input id="contactInfo" type="text" value={contactInfo} onChange={(e) => setContactInfo(e.target.value)} placeholder="Phone or alternate email" />
        </div>
        <div className="form-group">
          <label>
            <input type="radio" name="mode" checked={mode === 'new'} onChange={() => setMode('new')} /> Propose a new team
          </label>
          <label style={{ marginLeft: '1.5rem' }}>
            <input type="radio" name="mode" checked={mode === 'existing'} onChange={() => setMode('existing')} /> Request an existing team
          </label>
        </div>
        {mode === 'new' ? (
          <div className="form-group">
            <label htmlFor="teamName">Team Name</label>
            <input id="teamName" type="text" value={teamName} onChange={(e) => setTeamName(e.target.value)} />
          </div>
        ) : (
          <div className="form-group">
            <label htmlFor="teamId">Team ID</label>
            <input id="teamId" type="text" value={teamId} onChange={(e) => setTeamId(e.target.value)} placeholder="Found on the team's public page URL" />
          </div>
        )}
        {error && <div className="error-text">{error}</div>}
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Request'}
          </button>
        </div>
      </form>
    </div>
  )
}

const TeamDashboard = ({ team, roster, onRefresh }) => {
  const { getAccessTokenSilently } = useAuth0()
  const [name, setName] = useState(team.name || '')
  const [description, setDescription] = useState(team.description || '')
  const [savingTeam, setSavingTeam] = useState(false)
  const [teamError, setTeamError] = useState('')

  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [claimError, setClaimError] = useState('')

  const saveTeam = async (e) => {
    e.preventDefault()
    setTeamError('')
    setSavingTeam(true)
    try {
      await ApiService.updateMyTeam({ name: name.trim(), description: description.trim() }, getAccessTokenSilently)
      await onRefresh()
    } catch (e) {
      console.error('Failed to update team:', e)
      setTeamError('Failed to save changes. Please try again.')
    } finally {
      setSavingTeam(false)
    }
  }

  const search = async (e) => {
    e.preventDefault()
    setClaimError('')
    setSearching(true)
    try {
      const data = await ApiService.searchCompetitors(query, getAccessTokenSilently)
      setResults(data)
    } catch (e) {
      console.error('Failed to search competitors:', e)
      setClaimError('Search failed. Please try again.')
    } finally {
      setSearching(false)
    }
  }

  const claim = async (memberId) => {
    setClaimError('')
    try {
      await ApiService.claimMember(memberId, getAccessTokenSilently)
      setResults(results.filter((r) => r.id !== memberId))
      await onRefresh()
    } catch (e) {
      console.error('Failed to claim competitor:', e)
      setClaimError(e.status === 409 ? 'That competitor is already claimed by another team.' : 'Failed to claim competitor. Please try again.')
    }
  }

  const release = async (memberId) => {
    try {
      await ApiService.releaseMember(memberId, getAccessTokenSilently)
      await onRefresh()
    } catch (e) {
      console.error('Failed to release competitor:', e)
    }
  }

  return (
    <>
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Team Info</h3>
        <form onSubmit={saveTeam}>
          <div className="form-group">
            <label htmlFor="teamNameEdit">Team Name</label>
            <input id="teamNameEdit" type="text" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="form-group">
            <label htmlFor="teamDescriptionEdit">Description</label>
            <textarea id="teamDescriptionEdit" rows="3" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          {teamError && <div className="error-text">{teamError}</div>}
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={savingTeam}>
              {savingTeam ? 'Saving...' : 'Save Team Info'}
            </button>
          </div>
        </form>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Roster</h3>
        {roster.length === 0 ? (
          <div className="empty-message">No competitors claimed yet. Search below to add some.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Club</th>
                <th>Emails</th>
                <th>Claimed</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {roster.map((member) => (
                <tr key={member.id}>
                  <td>{member.first_name} {member.last_name}</td>
                  <td>{member.club}</td>
                  <td>{(member.emails || []).join(', ')}</td>
                  <td>{member.claimed_date ? new Date(member.claimed_date).toLocaleDateString() : ''}</td>
                  <td>
                    <button className="btn btn-secondary" onClick={() => release(member.id)}>Release</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '1rem' }}>Find Competitors to Claim</h3>
        <form onSubmit={search} style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
          <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or ID" style={{ flex: 1, padding: '0.6rem 0.75rem', borderRadius: '6px', border: '2px solid rgba(59,130,246,0.3)', background: 'rgba(255,255,255,0.05)', color: '#fff' }} />
          <button type="submit" className="btn btn-primary" disabled={searching}>
            {searching ? 'Searching...' : 'Search'}
          </button>
        </form>
        {claimError && <div className="error-text">{claimError}</div>}
        {results.length > 0 && (
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {results.map((member) => (
                <tr key={member.id}>
                  <td>{member.first_name} {member.last_name}</td>
                  <td>{member.claimed_team_id ? (member.claimed_team_id === team.id ? 'On your roster' : 'Claimed by another team') : 'Unclaimed'}</td>
                  <td>
                    {member.claimed_team_id !== team.id && (
                      <button className="btn btn-primary" onClick={() => claim(member.id)}>Claim</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}

const DashboardPage = () => {
  const { isAuthenticated, isLoading: authLoading, getAccessTokenSilently, loginWithRedirect } = useAuth0()
  const [state, setState] = useState('loading') // 'loading', 'has-team', 'no-access', 'error'
  const [team, setTeam] = useState(null)
  const [roster, setRoster] = useState([])

  const fetchTeam = async () => {
    try {
      setState('loading')
      const data = await ApiService.getMyTeam(getAccessTokenSilently)
      setTeam(data.team)
      setRoster(data.roster || [])
      setState('has-team')
    } catch (e) {
      if (e.status === 403) {
        setState('no-access')
      } else {
        console.error('Failed to load team dashboard:', e)
        setState('error')
      }
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      fetchTeam()
    }
  }, [isAuthenticated])

  if (authLoading) return <div className="loading-message">Loading...</div>

  if (!isAuthenticated) {
    return (
      <section className="section container">
        <div className="card" style={{ textAlign: 'center' }}>
          <h2 style={{ marginBottom: '1rem' }}>Please log in to manage your team</h2>
          <button className="btn btn-primary" onClick={() => loginWithRedirect()}>Login</button>
        </div>
      </section>
    )
  }

  return (
    <section className="section">
      <div className="container">
        <h1 className="page-title">My Team</h1>
        {state === 'loading' && <div className="loading-message">Loading...</div>}
        {state === 'error' && <div className="error-text">Failed to load your team. Please try again.</div>}
        {state === 'no-access' && <RequestAccessForm />}
        {state === 'has-team' && <TeamDashboard team={team} roster={roster} onRefresh={fetchTeam} />}
      </div>
    </section>
  )
}

export default DashboardPage
