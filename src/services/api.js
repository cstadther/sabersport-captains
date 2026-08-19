const API_BASE_URL = 'https://core.saber-sport.com/v1'

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL
  }

  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseURL}/${endpoint}`

    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    })

    if (!response.ok) {
      const errorText = await response.text()
      const error = new Error(`HTTP error! status: ${response.status}, message: ${errorText}`)
      error.status = response.status
      throw error
    }

    return response.json()
  }

  async makeAuthenticatedRequest(endpoint, getAccessToken, options = {}) {
    const token = await getAccessToken({
      authorizationParams: {
        audience: 'https://saber-sport.com'
      }
    })

    return this.makeRequest(endpoint, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...options.headers
      }
    })
  }

  // Public endpoints

  async getTeamRanking() {
    return this.makeRequest('team/ranking')
  }

  async getTeamPublic(teamId) {
    return this.makeRequest(`team/${teamId}`)
  }

  // Captain-authenticated endpoints

  async requestCaptainAccess(body, getAccessToken) {
    return this.makeAuthenticatedRequest('captain/request', getAccessToken, {
      method: 'POST',
      body: JSON.stringify(body)
    })
  }

  async getMyTeam(getAccessToken) {
    return this.makeAuthenticatedRequest('captain/team', getAccessToken)
  }

  async updateMyTeam(body, getAccessToken) {
    return this.makeAuthenticatedRequest('captain/team', getAccessToken, {
      method: 'POST',
      body: JSON.stringify(body)
    })
  }

  async searchCompetitors(query, getAccessToken) {
    return this.makeAuthenticatedRequest(`captain/search-competitors?q=${encodeURIComponent(query)}`, getAccessToken)
  }

  async claimMember(memberId, getAccessToken) {
    return this.makeAuthenticatedRequest(`captain/claim/${memberId}`, getAccessToken, {
      method: 'POST'
    })
  }

  async releaseMember(memberId, getAccessToken) {
    return this.makeAuthenticatedRequest(`captain/claim/${memberId}`, getAccessToken, {
      method: 'DELETE'
    })
  }
}

export default new ApiService()
