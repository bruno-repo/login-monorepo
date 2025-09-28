import express from 'express';
import { LoginRequest, LoginResponse, validateLoginRequest } from '../../../libs/shared-types/src/index';

const host = process.env.HOST ?? '0.0.0.0';
const port = process.env.PORT ? Number(process.env.PORT) : 3000;

const app = express();

// CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:4200');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Credentials', 'true');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Mock users database (in real app, use a proper database)
const users = [
  {
    id: '1',
    email: 'user@example.com',
    password: 'password123', // In real app, hash passwords
    name: 'John Doe'
  },
  {
    id: '2',
    email: 'admin@example.com',
    password: 'admin123',
    name: 'Admin User'
  }
];

app.get('/', (req, res) => {
  res.send({ message: 'Hello API' });
});

// Login endpoint
app.post('/api/login', (req, res) => {
  try {
    const loginData: LoginRequest = req.body;

    
    // Validate the request
    const validation = validateLoginRequest(loginData);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      } as LoginResponse);
    }
    // Find user by email
    const user = users.find(u => u.email === loginData.email);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      } as LoginResponse);
    }
    
    // Check password (in real app, compare hashed passwords)
    if (user.password !== loginData.password) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password????'
      } as LoginResponse);
    }
    
    // Generate a simple token (in real app, use JWT)
    const token = `token_${user.id}_${Date.now()}`;
    
    // Return success response
    return res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      }
    } as LoginResponse);
    
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    } as LoginResponse);
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(port, host, () => {
  console.log(`[ ready ] http://${host}:${port}`);
  console.log(`[ endpoints ]`);
  console.log(`  GET  / - Hello API`);
  console.log(`  POST /api/login - Login endpoint`);
  console.log(`  GET  /api/health - Health check`);
});
