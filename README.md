# Group Expense Tracker

A MERN stack application for tracking group expenses with automatic balance calculations and settlement suggestions.

## Features

- User registration and authentication with JWT tokens
- Create groups with unique invitation codes
- Join groups using invitation codes
- Add expenses with automatic equal splitting among group members
- View transaction history and expense details
- Calculate and display balances among group members
- Generate settlement suggestions to minimize transactions
- Responsive Material-UI interface with dark mode support
- Real-time balance updates

## Tech Stack

- **Frontend:** React.js with Material-UI, React Router, Axios
- **Backend:** Node.js with Express.js, JWT authentication
- **Database:** MongoDB with Mongoose ODM

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (running on localhost:27017)
- npm or yarn

## Environment Variables

Create a `.env` file in the backend directory with:

```env
MONGO_URI=mongodb://localhost:27017/group-expense
JWT_SECRET=jwt_secret_key
PORT=5000
```

## Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd group-expense
   ```

2. **Install MongoDB** and ensure it's running on localhost:27017

3. **Backend Setup**
   ```bash
   cd backend
   npm install
   npm run seed  # Optional: Add sample data
   npm run dev   # Development mode with nodemon
   
   ```

4. **Frontend Setup** (in a new terminal)
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

5. **Access the application**
   - Frontend: http://localhost:5174
   - Backend API: http://localhost:5000

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
  - Body: `{ name, email, password }`
- `POST /api/auth/login` - Login user
  - Body: `{ email, password }`
- `GET /api/auth/me` - Get current user info (requires auth token)

### Groups
- `POST /api/groups` - Create a new group (requires auth)
  - Body: `{ name }`
- `POST /api/groups/join` - Join a group with invitation code (requires auth)
  - Body: `{ invitationCode }`
- `GET /api/groups` - Get user's groups (requires auth)
- `GET /api/groups/:id` - Get group details (requires auth)

### Expenses
- `POST /api/expenses` - Add a new expense (requires auth)
  - Body: `{ title, amount, date, groupId }`
- `GET /api/expenses/group/:groupId` - Get expenses for a group (requires auth)
- `GET /api/expenses/balances/:groupId` - Get balance summary for a group (requires auth)
- `GET /api/expenses/settlements/:groupId` - Get settlement suggestions for a group (requires auth)

## Sample Data

The application includes a seed script that creates sample users, groups, and expenses.

**Test Credentials:**
- Email: `alice@example.com`, Password: `password`
- Email: `bob@example.com`, Password: `password`
- Email: `charlie@example.com`, Password: `password`

To run the seed script:
```bash
cd backend
npm run seed
```

## Project Structure

```
group-expense/
├── backend/
│   ├── middleware/
│   │   └── middleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Group.js
│   │   └── Expense.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── groups.js
│   │   └── expenses.js
│   ├── .env
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── GroupDetails.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── theme.js
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
└── README.md
```

## Usage

1. **Register/Login**: Create an account or login with existing credentials
2. **Create Group**: Create a new group and share the invitation code
3. **Join Group**: Use invitation codes to join existing groups
4. **Add Expenses**: Add expenses to groups with automatic splitting
5. **View Balances**: Check who owes what and settlement suggestions
6. **Settle Up**: Use settlement suggestions to minimize transactions


