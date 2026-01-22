import { useState } from 'react'
import { TextField, Button, Container, Typography, Box, CircularProgress } from '@mui/material'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const Register = ({ setToken, setUser }) => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await axios.post(
        'http://localhost:5000/api/auth/register',
        { name, email, password }
      )

      localStorage.setItem('token', res.data.token)
      setToken(res.data.token)
      setUser(res.data.user)
      navigate('/login')
    } catch (err) {
      alert('Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          mt: 6,
          p: 4,
          borderRadius: 3,
          boxShadow: 6,
          bgcolor: 'background.paper',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: 10
          }
        }}
      >
        <Typography variant="h4" align="center" sx={{ mb: 3, fontWeight: 600 }}>
          Create Account
        </Typography>

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            margin="normal"
            label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <TextField
            fullWidth
            margin="normal"
            label="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <TextField
            fullWidth
            margin="normal"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={loading || !name || !email || !password}
            sx={{ mt: 3, py: 1.2 }}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Register'}
          </Button>
        </form>

        <Button
          fullWidth
          onClick={() => navigate('/login')}
          sx={{ mt: 2, textTransform: 'none' }}
        >
          Already have an account? Login
        </Button>
      </Box>
    </Container>
  )
}

export default Register
