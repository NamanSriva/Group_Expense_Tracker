import { useState } from 'react'
import { TextField, Button, Container, Typography, Box, CircularProgress } from '@mui/material'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const Login = ({ setToken, setUser }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
const [error, setError] = useState('')

const shakeStyle = {
  animation: 'shake 0.3s',
  '@keyframes shake': {
    '0%': { transform: 'translateX(0)' },
    '25%': { transform: 'translateX(-5px)' },
    '50%': { transform: 'translateX(5px)' },
    '75%': { transform: 'translateX(-5px)' },
    '100%': { transform: 'translateX(0)' }
  }
}


 const handleSubmit = async (e) => {
  e.preventDefault()
  setLoading(true)
  setError('')

  try {
    const res = await axios.post(
      'http://localhost:5000/api/auth/login',
      { email, password }
    )

    // Save token
    localStorage.setItem('token', res.data.token)
    setToken(res.data.token)
    setUser(res.data.user)

    // Redirect to dashboard
    navigate('/')
  } catch (err) {
     setError(
    err?.response?.data?.message || 'Invalid email or password'
  );
  } finally {
    setLoading(false)
  }
}


  return (
<Container maxWidth="sm">
  <Box
    sx={{
      mt: 4,
      p: 4,
      borderRadius: 3,
      maxHeight:'80vh',
      boxShadow: 6,
      bgcolor: 'background.paper',
      ...(error && shakeStyle),
      transition: 'all 0.3s ease'
    }}
  >
    <Typography variant="h4" align="center" sx={{ mb: 3 }}>
      Login
    </Typography>


    {typeof error === 'string' && error.length > 0 && (
  <Typography color="error" align="center" sx={{ mb: 2 }}>
    {error}
  </Typography>
)}


    <form onSubmit={handleSubmit}>
      <TextField
        fullWidth
        label="Email"
        margin="normal"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <TextField
        fullWidth
        label="Password"
        type="password"
        margin="normal"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <Button
        type="submit"
        variant="contained"
        fullWidth
        disabled={loading}
        sx={{ mt: 3, py: 1.2 }}
      >
        {loading ? <CircularProgress size={24} color="inherit" /> : 'Login'}
      </Button>
    </form>

    <Button
      fullWidth
      onClick={() => navigate('/register')}
      sx={{ mt: 2, textTransform: 'none' }}
    >
      Don’t have an account? Register
    </Button>
  </Box>
</Container>


  )
}

export default Login