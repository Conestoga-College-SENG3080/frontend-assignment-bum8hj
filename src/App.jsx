import { useEffect, useState } from 'react'
import { login } from './api'

const USERNAME = 'halqhwaizi6386' 
const PASSWORD = '8896386'

function App() {
  const [token, setToken] = useState(null)
  const [user, setUser] = useState(null)

  // Login when app loads/mounts
  useEffect(() => {
    const authenticate = async () => {
      try {
        const data = await login(USERNAME, PASSWORD)

        // Persist token and user info in state to stay logged in across views
        setToken(data.access_token)
        setUser(data.user)
      } catch (error) {
        console.error("Authentication failed:", error)
      }
    }

    authenticate()
  }, [])

  if (!token || !user) return <div>Loading Creddit...</div>

  return (
    <div>
      <header>
        <h1>Creddit</h1>
        <p>Welcome, <b>{user.firstName} {user.lastName}</b></p>
      </header>
    </div>
  )
}

export default App
