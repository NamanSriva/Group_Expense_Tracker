import { createTheme } from '@mui/material/styles'

const getTheme = (mode = 'light') =>
  createTheme({
    palette: {
      mode,
      primary: {
        main: '#1976d2'
      },
      secondary: {
        main: '#9c27b0'
      },
      background: {
        default: mode === 'dark' ? '#121212' : '#f4f6f8',
        paper: mode === 'dark' ? '#1e1e1e' : '#ffffff'
      }
    },

    shape: {
      borderRadius: 10
    },

    typography: {
      fontFamily: `'Inter', 'Roboto', 'Helvetica', 'Arial', sans-serif`,
      h4: {
        fontWeight: 600
      },
      button: {
        textTransform: 'none',
        fontWeight: 600
      }
    },

    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-1px)'
            }
          }
        }
      },

      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              transition: 'all 0.3s ease'
            }
          }
        }
      },

      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none'
          }
        }
      }
    }
  })

export default getTheme
