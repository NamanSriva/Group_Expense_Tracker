import { Routes, Route } from 'react-router-dom'
import { useEffect, useState } from 'react'
import axios from 'axios'
import Login from './components/Login'
import Register from './components/Register'
import Dashboard from './components/Dashboard'
import GroupDetails from './components/GroupDetails'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import Unauthorized from './components/Unauthorized'

function App({ darkMode, setDarkMode }) {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [user, setUser] = useState(null)
  const [loadingUser, setLoadingUser] = useState(true)

  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        setLoadingUser(false)
        return
      }

      try {
        const res = await axios.get(
          'http://localhost:5000/api/auth/me',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )
        setUser(res.data)
      } catch (err) {
        localStorage.removeItem('token')
        setToken(null)
        setUser(null)
      } finally {
        setLoadingUser(false)
      }
    }

    loadUser()
  }, [token])

  if (loadingUser) {
    return (
      <div style={{ textAlign: 'center', marginTop: '40vh' }}>
        Loading...
      </div>
    )
  }

  return (
    <>
  
      <Navbar user={user} token={token} setToken={setToken} setUser={setUser} darkMode={darkMode}
  setDarkMode={setDarkMode}/>

      <Routes>
        <Route path="/login" element={<Login setToken={setToken} setUser={setUser} />} />
        <Route path="/register" element={<Register setToken={setToken} setUser={setUser} />} />
       

        {/* Protected Dashboard */}
        <Route
          path="/"
          element={
            <ProtectedRoute token={token}>
              <Dashboard token={token} user={user} setToken={setToken} setUser={setUser} />
            </ProtectedRoute>
          }
        />

        {/* Protected Group Page */}
        <Route
          path="/group/:id"
          element={
            <ProtectedRoute token={token}>
              <GroupDetails token={token} user={user} setToken={setToken} setUser={setUser} />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Unauthorized />} />
      </Routes>
  
    </>
  )
}

export default App
