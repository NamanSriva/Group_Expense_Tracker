import Unauthorized from './Unauthorized'

const ProtectedRoute = ({ token, children }) => {
  if (!token) {
    return <Unauthorized />
  }

  return children
}

export default ProtectedRoute
