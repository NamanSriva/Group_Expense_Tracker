import { useState, useEffect } from 'react'
import { Container, Typography, Button, TextField, List, ListItem, ListItemText, Box, Avatar } from '@mui/material'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const Dashboard = ({ token, user, setToken, setUser }) => {
  const [groups, setGroups] = useState([])
  const [newGroupName, setNewGroupName] = useState('')
  const [invitationCode, setInvitationCode] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    fetchGroups()
  }, [])

  const fetchGroups = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/groups', { headers: { Authorization: `Bearer ${token}` } })
      setGroups(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  const createGroup = async () => {
    try {
      await axios.post('http://localhost:5000/api/groups', { name: newGroupName }, { headers: { Authorization: `Bearer ${token}` } })
      setNewGroupName('')
      fetchGroups()
    } catch (err) {
      alert('Failed to create group')
    }
  }

  const joinGroup = async () => {
    try {
      await axios.post('http://localhost:5000/api/groups/join', { invitationCode }, { headers: { Authorization: `Bearer ${token}` } })
      setInvitationCode('')
      fetchGroups()
    } catch (err) {
      alert('Failed to join group')
    }
  }

  return (
   <Container maxWidth="md">
  {/* Header */}
  <Typography
    variant="h4"
    sx={{
      mt: 4,
      mb: 3,
      fontWeight: 600,
      textAlign: 'center'
    }}
  >
    Dashboard
  </Typography>

  {/* User Details */}
{user && (
  <Box
    sx={{
      p: 4,
      mb: 4,
      borderRadius: 3,
      bgcolor: 'background.paper',
      boxShadow: 4,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      textAlign: 'center',
      width: 'fit-content',
     
      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: 8
      }
    }}
  >
    {/* Avatar */}
    <Avatar
      sx={{
        width: 88,
        height: 88,
        mb: 2,
        bgcolor: 'primary.main',
        fontSize: 32,
        fontWeight: 700
      }}
    >
      {user.name?.charAt(0).toUpperCase()}
    </Avatar>

    {/* User Info */}
    <Typography variant="h6" sx={{ fontWeight: 600 }}>
      {user.name}
    </Typography>

    <Typography
      variant="body2"
      color="text.secondary"
      sx={{ mb: 1 }}
    >
      {user.email}
    </Typography>

    <Typography
      variant="caption"
      sx={{
        px: 2,
        py: 0.5,
        borderRadius: 2,
        bgcolor: 'action.hover',
        color: 'text.secondary'
      }}
    >
      Logged in
    </Typography>
  </Box>
)}



  {/* Create Group */}
  <Box
    sx={{
      p: 3,
      mb: 3,
      borderRadius: 3,
      bgcolor: 'background.paper',
      boxShadow: 4,
      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
      '&:hover': {
        transform: 'translateY(-3px)',
        boxShadow: 8
      }
    }}
  >
    <Typography variant="h6" sx={{ mb: 2 }}>
      Create a Group
    </Typography>

    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
      <TextField
        fullWidth
        label="New Group Name"
        value={newGroupName}
        onChange={(e) => setNewGroupName(e.target.value)}
      />
      <Button
        variant="contained"
        onClick={createGroup}
        sx={{
          minWidth: 160,
          transition: 'all 0.3s ease',
          '&:hover': { transform: 'scale(1.05)' }
        }}
      >
        Create Group
      </Button>
    </Box>
  </Box>

  {/* Join Group */}
  <Box
    sx={{
      p: 3,
      mb: 4,
      borderRadius: 3,
      bgcolor: 'background.paper',
      boxShadow: 4,
      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
      '&:hover': {
        transform: 'translateY(-3px)',
        boxShadow: 8
      }
    }}
  >
    <Typography variant="h6" sx={{ mb: 2 }}>
      Join a Group
    </Typography>

    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
      <TextField
        fullWidth
        label="Invitation Code"
        value={invitationCode}
        onChange={(e) => setInvitationCode(e.target.value)}
      />
      <Button
        variant="contained"
        color="secondary"
        onClick={joinGroup}
        sx={{
          minWidth: 160,
          transition: 'all 0.3s ease',
          '&:hover': { transform: 'scale(1.05)' }
        }}
      >
        Join Group
      </Button>
    </Box>
  </Box>

  {/* Group List */}
  <Typography variant="h6" sx={{ mb: 2 }}>
    Your Groups
  </Typography>

  {groups.length === 0 ? (
  <Box
    sx={{
      mt: 4,
      p: 4,
      textAlign: 'center',
      borderRadius: 3,
      bgcolor: 'background.paper',
      boxShadow: 3,
      animation: 'fadeIn 0.6s ease',
      '@keyframes fadeIn': {
        from: { opacity: 0, transform: 'translateY(10px)' },
        to: { opacity: 1, transform: 'translateY(0)' }
      }
    }}
  >
    <Typography variant="h6" sx={{ mb: 1 }}>
      You’re not part of any group yet
    </Typography>
    <Typography color="text.secondary">
      🧠Create a new group or join one using an invitation code.
    </Typography>
  </Box>
) : (
  <List>
    {groups.map(group => (
      <ListItem
        key={group._id}
        onClick={() => navigate(`/group/${group._id}`)}
        sx={{
          mb: 1.5,
          borderRadius: 2,
          cursor: 'pointer',
          bgcolor: 'background.paper',
          boxShadow: 2,
          transition: 'all 0.25s ease',
          '&:hover': {
            transform: 'translateX(6px)',
            boxShadow: 6,
            bgcolor: 'action.hover'
          }
        }}
      >
        <ListItemText
          primary={
            <Typography sx={{ fontWeight: 600 }}>
              {group.name}
            </Typography>
          }
          secondary={`Members: ${group.members.length} • Code: ${group.invitationCode}`}
        />
      </ListItem>
    ))}
  </List>
)}
</Container>

  )
}

export default Dashboard