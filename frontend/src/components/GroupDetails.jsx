import { useState, useEffect } from 'react'
import { Container, Typography, Button, TextField, List, ListItem, ListItemText, Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton } from '@mui/material'
import { ContentCopy } from '@mui/icons-material'
import axios from 'axios'
import { useParams } from 'react-router-dom'

const GroupDetails = ({ token, user, setToken, setUser }) => {
  const { id } = useParams()
  const [group, setGroup] = useState(null)
  const [expenses, setExpenses] = useState([])
  const [balances, setBalances] = useState([])
  const [settlements, setSettlements] = useState([])
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState('')

  useEffect(() => {
    fetchGroup()
    fetchExpenses()
    fetchBalances()
    fetchSettlements()
  }, [])

  const fetchGroup = async () => {
    console.log('Fetching group with id:', id)
    console.log('Token:', token)
    try {
      const res = await axios.get(`http://localhost:5000/api/groups/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      console.log('Group data:', res.data)
      setGroup(res.data)
      
    } catch (err) {
      console.error('Error fetching group:', err)
    }
  }

  const fetchExpenses = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/expenses/group/${id}`, { headers: { Authorization: `Bearer ${token}` }, timeout: 5000 })
      setExpenses(res.data)
    } catch (err) {
      console.error('Error fetching expenses:', err)
    }
  }

  const fetchBalances = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/expenses/balances/${id}`, {
          headers: { Authorization: `Bearer ${token}` }, timeout: 5000 })
      console.log('Balances:', res.data)
      setBalances(res.data)
    } catch (err) {
      console.error('Error fetching balances:', err)
    }
  }

  const fetchSettlements = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/expenses/settlements/${id}`, { 
        headers: { Authorization: `Bearer ${token}` }, timeout: 5000 })
      setSettlements(res.data)
    } catch (err) {
      console.error('Error fetching settlements:', err)
    }
  }

  const addExpense = async () => {
    try {
      await axios.post('http://localhost:5000/api/expenses', { title, amount: parseFloat(amount), date, groupId: id }, { headers: { Authorization: `Bearer ${token}` } })
      setTitle('')
      setAmount('')
      setDate('')
      fetchExpenses()
      fetchBalances()
      fetchSettlements()
    } catch (err) {
      alert('Failed to add expense')
    }
  }

  return (
    <Container maxWidth="md">
      {group && <Typography variant="h4">{group.name}</Typography>}
      <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
        <Typography variant="h6">Invitation Code: {group ? (group.invitationCode || 'Not set') : 'Loading...'}</Typography>
        {group?.invitationCode && (
          <IconButton onClick={() => navigator.clipboard.writeText(group.invitationCode)} sx={{ ml: 1 }}>
            <ContentCopy />
          </IconButton>
        )}
      </Box>
     <Box
  sx={{
    mt: 4,
    p: 3,
    borderRadius: 3,
    bgcolor: 'background.paper',
    boxShadow: 4,
    display: 'flex',
    flexWrap: 'wrap',
    gap: 2,
    alignItems: 'center',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    '&:hover': {
      transform: 'translateY(-3px)',
      boxShadow: 8
    }
  }}
>
  <Typography variant="h6" sx={{ width: '100%', fontWeight: 600 }}>
    Add Expense
  </Typography>

  <TextField
    label="Title"
    value={title}
    onChange={(e) => setTitle(e.target.value)}
    sx={{ flex: 1, minWidth: 180 }}
  />

  <TextField
    label="Amount"
    type="number"
    value={amount}
    onChange={(e) => setAmount(e.target.value)}
    sx={{ width: 140 }}
    InputProps={{
      startAdornment: <span style={{ marginRight: 4 }}>₹</span>
    }}
  />

  <TextField
    label="Date"
    type="date"
    value={date}
    onChange={(e) => setDate(e.target.value)}
    InputLabelProps={{ shrink: true }}
    sx={{ width: 170 }}
  />

  <Button
    onClick={addExpense}
    variant="contained"
    disabled={!title || !amount || !date}
    sx={{
      px: 3,
      height: 56,
      fontWeight: 600,
      transition: 'all 0.25s ease',
      '&:hover': {
        transform: 'scale(1.05)'
      }
    }}
  >
    Add Expense
  </Button>
</Box>

      <Typography variant="h5" sx={{ mt: 4 }}>Balances</Typography>
      <TableContainer component={Paper}>
        <Table>
  <TableHead>
    <TableRow>
      <TableCell>User</TableCell>
      <TableCell align="right">Paid</TableCell>
      <TableCell align="right">Share</TableCell>
      <TableCell align="right">Balance</TableCell>
    </TableRow>
  </TableHead>

  <TableBody>
    {balances.map(row => (
      <TableRow key={row.user._id}>
        <TableCell>{row.user.name}</TableCell>
        <TableCell align="right">₹{row.paid}</TableCell>
        <TableCell align="right">₹{row.share}</TableCell>
        <TableCell
          align="right"
          style={{
            color: row.balance >= 0 ? 'green' : 'red',
            fontWeight: 600
          }}
        >
          {row.balance >= 0 ? '+' : ''}
          ₹{row.balance}
        </TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>

      </TableContainer>
      <Typography variant="h5" sx={{ mt: 4, mb: 2, fontWeight: 600 }}>
  Settlement Suggestions
</Typography>

<List sx={{ maxWidth: 700, mx: 'auto' }}>
  {settlements.map((settlement, index) => (
    <ListItem
      key={index}
      sx={{
        mb: 1.5,
        borderRadius: 2,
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
            💸 {settlement.from}
            <Typography component="span" sx={{ mx: 1, fontWeight: 400 }}>
              pays
            </Typography>
            <Typography component="span" color="error.main" sx={{ fontWeight: 600 }}>
              ₹{settlement.amount}
            </Typography>
            <Typography component="span" sx={{ mx: 1, fontWeight: 400 }}>
              to
            </Typography>
            <Typography component="span" color="success.main" sx={{ fontWeight: 600 }}>
              {settlement.to}
            </Typography>
          </Typography>
        }
      />
    </ListItem>
  ))}
</List>

     <Typography variant="h5" sx={{ mt: 5, mb: 2, fontWeight: 600 }}>
  Expense History
</Typography>

<List sx={{ maxWidth: 800, mx: 'auto' }}>
  {expenses.map(expense => (
    <ListItem
      key={expense._id}
      sx={{
        mb: 2,
        borderRadius: 2,
        bgcolor: 'background.paper',
        boxShadow: 2,
        transition: 'all 0.25s ease',
        '&:hover': {
          transform: 'translateY(-3px)',
          boxShadow: 6
        }
      }}
    >
      <ListItemText
        primary={
          <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <Typography sx={{ fontWeight: 600 }}>
              🧾 {expense.title}
            </Typography>

            <Typography sx={{ fontWeight: 600, color: 'primary.main' }}>
              ₹{expense.amount}
            </Typography>
          </Box>
        }
        secondary={
          <Box sx={{ mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Paid by <b>{expense.payer.name}</b> •{' '}
              {new Date(expense.date).toLocaleDateString()}
            </Typography>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Split:
              {expense.splits.map(s => (
                <Typography
                  key={s.user ? s.user._id : 'unknown'}
                  component="span"
                  sx={{
                    ml: 1,
                    px: 1,
                    py: 0.3,
                    borderRadius: 1,
                    bgcolor: 'action.hover',
                    fontSize: '0.75rem'
                  }}
                >
                  {s.user ? s.user.name : 'Unknown'}: ₹{s.amount}
                </Typography>
              ))}
            </Typography>
          </Box>
        }
      />
    </ListItem>
  ))}
</List>

    </Container>
  )
}

export default GroupDetails