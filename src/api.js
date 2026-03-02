const BASE_URL = 'https://awf-api.lvl99.dev'

export const login = async (username, password) => {
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  })

  console.log(response)

  if (!response.ok) throw new Error('Login failed')

  return response.json()
}
