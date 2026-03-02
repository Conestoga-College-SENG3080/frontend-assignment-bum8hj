import { useEffect, useState } from 'react'
import { authFetch, login } from './api'

const USERNAME = 'halqhwaizi6386' 
const PASSWORD = '8896386'

function App() {
  const [token, setToken] = useState(null)
  const [user, setUser] = useState(null)

  const [forumName, setForumName] = useState('')
  const [posts, setPosts] = useState([])

  const searchForum = async () => {
    if (!forumName) return
    try {
      const data = await authFetch(`/forums/${forumName}?sortBy=hot&limit=10`, token)
      setPosts(data)
    } catch (error) {
      console.error("Error fetching forum posts:", error)
    }
  }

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

      <div>
        <div>
          <input 
            type="text" 
            placeholder="Enter forum name (e.g. funny, todayilearned)" 
            value={forumName}
            onChange={(e) => setForumName(e.target.value)}
          />
          <button onClick={searchForum}>Search</button>
        </div>

        <div>
          {posts.map(post => (
            <div key={post.id}>
              <h3>{post.title}</h3>
              <p>{post.content}</p>
              <p>By {post.author} | Likes: {post.totalLikes}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default App
