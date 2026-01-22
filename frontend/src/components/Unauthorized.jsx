import { Box, Typography, Button } from '@mui/material'
import { useNavigate } from 'react-router-dom'

const Unauthorized = () => {
  const navigate = useNavigate()

  return (
    <Box
      sx={{
        minHeight: '70vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        px: 2
      }}
    >
      <Typography variant="h4" sx={{ mb: 1, fontWeight: 600 }}>
        🚫 Access Denied
      </Typography>

      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Either you are not logged in or the Page does not exists. Please login to access this page.
      </Typography>

      <Button
        variant="contained"
        onClick={() => navigate('/login')}
      >
        Go to Login
      </Button>
    </Box>
  )
}

export default Unauthorized
