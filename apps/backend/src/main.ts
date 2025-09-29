import express from 'express';
import { PrismaClient } from '@prisma/client';
import { LoginRequest, LoginResponse, validateLoginRequest } from '../../../libs/shared-types/src/index';
import { PasswordUtils } from './utils/password';

const prisma = new PrismaClient();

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

// Database is now managed by Prisma ORM

app.get('/', (req, res) => {
  res.send({ message: 'Hello API' });
});

// Login endpoint
app.post('/api/login', async (req, res) => {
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
    // Find user by email using Prisma
    const user = await prisma.user.findUnique({
      where: { email: loginData.email }
    });
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      } as LoginResponse);
    }
    
    // Check password by comparing with hashed password
    const isValidPassword = await PasswordUtils.compare(loginData.password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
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

// Register endpoint
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    // Basic validation
    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    // Check if user already exists using Prisma
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Hash the password before storing
    const hashedPassword = await PasswordUtils.hash(password);

    // Create new user using Prisma
    const newUser = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name
      }
    });

    // Return success response (without password)
    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(port, host, async () => {
  console.log(`[ ready ] http://${host}:${port}`);
  console.log(`[ endpoints ]`);
  console.log(`  GET  / - Hello API`);
  console.log(`  POST /api/login - Login endpoint`);
  console.log(`  POST /api/register - Register endpoint`);
  console.log(`  GET  /api/health - Health check`);
  console.log(`[ database ] SQLite with Prisma ORM`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
