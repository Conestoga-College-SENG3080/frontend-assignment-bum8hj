import { useEffect, useState } from 'react'
import { authFetch, login } from './api'

const USERNAME = import.meta.env.VITE_USERNAME
const PASSWORD = import.meta.env.VITE_PASSWORD

function App() {
  const [token, setToken] = useState(null)
  const [user, setUser] = useState(null)

  // Broke man's react-router
  const [view, setView] = useState('home') // 'home' or 'favorites'

  const [forumName, setForumName] = useState('')
  const [posts, setPosts] = useState([])
  const [favoritePosts, setFavoritePosts] = useState([])

  // React was crying about cascading updates or something when using useEffect
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('creddit_favorites')
    return saved ? JSON.parse(saved) : []
  })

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

  // Function to search for a forum and load its posts (10 posts sorted by hot)
  const searchForum = async () => {
    if (!forumName) return
    try {
      const data = await authFetch(`/forums/${forumName}?sortBy=hot&limit=10`, token)
      setPosts(data)
    } catch (error) {
      console.error("Error fetching forum posts:", error)
    }
  }

  // Function to fetch favorite posts
  const loadFavoritePosts = async () => {
    if (favorites.length === 0) {
      setFavoritePosts([])
      return
    }

    try {
      const res = await fetch(`https://awf-api.lvl99.dev/posts`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ids: favorites })
      })

      const data = await res.json()
      setFavoritePosts(data)
    } catch (err) {
      console.error("Error loading favorites:", err)
    }
  }

  // Keep favorites in sync with localStorage
  useEffect(() => {
    localStorage.setItem('creddit_favorites', JSON.stringify(favorites))
  }, [favorites])

  // Function to favorite/unfavorite a post by ID
  const toggleFavorite = (postId) => {
    let newFavs
    if (favorites.includes(postId)) {
      newFavs = favorites.filter(id => id !== postId)
      
      // Remove from UI if we're on the favorites view
      setFavoritePosts(prev => prev.filter(p => p.id !== postId))
    } else {
      newFavs = [...favorites, postId]
    }
    
    setFavorites(newFavs)

    localStorage.setItem('creddit_favorites', JSON.stringify(newFavs))
  }

  if (!token || !user) return <div>Loading Creddit...</div>

  return (
    <div>
      <header>
        <h1>Creddit</h1>
        <p>Welcome, <b>{user.firstName} {user.lastName}</b></p>
        
        <nav>
          <button onClick={() => setView('home')}>Home</button>
          <button onClick={() => {
            setView('favorites')
            loadFavoritePosts()
          }}>My Favorites</button>
      </nav>
      </header>
      
      {view === 'home' ? (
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
                
                <button onClick={() => toggleFavorite(post.id)}>
                  {favorites.includes(post.id) ? 'Unfavorite' : 'Favorite'}
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div>
          <h2>My Favorite Posts</h2>
          {favoritePosts.length === 0 && <p>No favorites yet.</p>}

          {favoritePosts.map(post => (
            <div key={post.id}>
              <h3>{post.title}</h3>
              <p>{post.content}</p>
              <p>By {post.author} | Likes: {post.totalLikes}</p>

              <button onClick={() => toggleFavorite(post.id)}>Unfavorite</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default App
