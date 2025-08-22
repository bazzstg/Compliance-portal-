const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const multer = require('multer');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
require('dotenv').config();

// Import database service
const db = require('./services/database');
const { supabase, supabaseAdmin } = require('./config/supabase');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'seza-portal-secret-key-change-in-production';
const NODE_ENV = process.env.NODE_ENV || 'development';
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

// Validate environment variables
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    console.error('❌ Missing Supabase configuration. Please check your .env file.');
    console.log('Required environment variables:');
    console.log('- SUPABASE_URL');
    console.log('- SUPABASE_ANON_KEY');
    process.exit(1);
}

console.log(`🌎 Environment: ${NODE_ENV}`);
console.log(`🔗 Base URL: ${BASE_URL}`);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

// Middleware
app.use(helmet({
  contentSecurityPolicy: false // Disable CSP for development
}));
app.use(cors());
app.use(morgan('combined'));
app.use(limiter);
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

// Debug middleware - log ALL requests
app.use((req, res, next) => {
  console.log(`🌐 ${req.method} ${req.path} - ${new Date().toISOString()}`);
  next();
});

// Serve static files for specific directories to avoid API route conflicts
app.use('/js', express.static(path.join(__dirname, 'js')));
app.use('/css', express.static(path.join(__dirname, 'css')));
app.use('/images', express.static(path.join(__dirname, 'images')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/admin', express.static(path.join(__dirname, 'admin')));
app.use('/user', express.static(path.join(__dirname, 'user')));

// File upload configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|doc|docx|xls|xlsx|jpg|jpeg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, DOCX, XLS, XLSX, JPG, JPEG, PNG files are allowed.'));
    }
  }
});

// Database connection handled by Supabase service layer
// See: ./services/database.js and ./config/supabase.js

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    console.log('❌ No token provided for:', req.url);
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      console.log('❌ Token verification failed for:', req.url, err.message);
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    console.log('✅ Token verified for user:', user.username, 'accessing:', req.url);
    req.user = user;
    next();
  });
};

// Middleware to check admin role
const requireAdmin = (req, res, next) => {
  console.log('🔐 Checking admin access for user:', req.user?.username, 'role:', req.user?.role);
  if (req.user.role !== 'admin') {
    console.log('❌ Admin access denied for user:', req.user?.username);
    return res.status(403).json({ error: 'Admin access required' });
  }
  console.log('✅ Admin access granted for user:', req.user?.username);
  next();
};

// Test endpoint to verify routing works
app.get('/api/test', (req, res) => {
  console.log('🧪 Test endpoint called');
  res.json({ success: true, message: 'Test endpoint working' });
});

// Test Supabase connection endpoint
app.get('/api/test-db', async (req, res) => {
  console.log('🗄️ Testing database connection');
  try {
    const users = await db.getAllUsers();
    console.log('📊 Database test successful, users count:', users?.length || 0);
    res.json({ 
      success: true, 
      message: 'Database connection working', 
      userCount: users?.length || 0,
      users: users?.slice(0, 2) // Return first 2 users for testing
    });
  } catch (error) {
    console.error('❌ Database test failed:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Database connection failed', 
      error: error.message 
    });
  }
});

// Helper function to generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { 
      id: user.id, 
      username: user.username, 
      email: user.email, 
      role: user.role,
      company_name: user.company_name
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
};

// Routes

// Serve HTML pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// User routes
app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'user', 'executive-dashboard.html'));
});

app.get('/submissions', (req, res) => {
  res.sendFile(path.join(__dirname, 'submissions.html'));
});

app.get('/documents', (req, res) => {
  res.sendFile(path.join(__dirname, 'user', 'documents.html'));
});

app.get('/profile', (req, res) => {
  res.sendFile(path.join(__dirname, 'user', 'profile.html'));
});

app.get('/compliance-form', (req, res) => {
  res.sendFile(path.join(__dirname, 'user', 'compliance-form.html'));
});

// Admin routes
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin', 'admin.html'));
});

app.get('/admin-profile', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin', 'admin-profile.html'));
});

// Shared routes
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'shared', 'login.html'));
});

app.get('/signup', (req, res) => {
  res.sendFile(path.join(__dirname, 'shared', 'signup.html'));
});

app.get('/verify-email', (req, res) => {
  res.sendFile(path.join(__dirname, 'shared', 'verify-email.html'));
});

app.get('/resend-verification', (req, res) => {
  res.sendFile(path.join(__dirname, 'shared', 'resend-verification.html'));
});

// Handle Supabase auth confirmation
app.get('/auth/confirm', async (req, res) => {
  const { token_hash, type } = req.query;
  
  try {
    if (type === 'signup' && token_hash) {
      // Verify the user with Supabase
      const { data, error } = await supabase.auth.verifyOtp({
        token_hash,
        type: 'signup'
      });
      
      if (error) {
        console.error('Email confirmation error:', error);
        return res.redirect('/login?error=confirmation_failed');
      }
      
      if (data.user) {
        // Note: email_verified column needs to be added to database
        // For now, Supabase auth handles verification status
        console.log('✅ User email verified:', data.user.email);
        
        // User confirmed successfully, redirect to login with success message
        return res.redirect('/login?message=email_verified');
      }
    }
    
    // Fallback redirect
    res.redirect('/login?error=invalid_confirmation');
  } catch (error) {
    console.error('Auth confirmation error:', error);
    res.redirect('/login?error=server_error');
  }
});

app.get('/preferences', (req, res) => {
  res.sendFile(path.join(__dirname, 'shared', 'preferences.html'));
});

// Test route for debugging auth
app.get('/test-auth', (req, res) => {
  res.sendFile(path.join(__dirname, 'test-auth.html'));
});

app.get('/debug-auth', (req, res) => {
  res.sendFile(path.join(__dirname, 'debug-auth.html'));
});

// Handle legacy routes
app.get('/dashboard-improved', (req, res) => {
  res.redirect('/dashboard');
});

app.get('/form', (req, res) => {
  res.redirect('/compliance-form');
});

// Authentication routes
// Resend verification email endpoint
app.post('/api/auth/resend-verification', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    console.log('🔄 Resending verification email for:', email);

    // Use Supabase to resend confirmation email
    const { data, error } = await supabase.auth.resend({
      type: 'signup',
      email: email,
      options: {
        emailRedirectTo: `${BASE_URL}/auth/confirm`
      }
    });

    if (error) {
      console.error('❌ Resend verification error:', error);
      if (error.message.includes('Email not confirmed')) {
        return res.status(400).json({ 
          error: 'User already verified or email not found'
        });
      }
      return res.status(400).json({ 
        error: error.message || 'Failed to resend verification email'
      });
    }

    console.log('✅ Verification email resent successfully');

    res.json({
      success: true,
      message: 'Verification email sent! Please check your inbox and spam folder.'
    });

  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    console.log('🔐 Login attempt for:', username);

    if (!username || !password) {
      return res.status(400).json({ error: 'Username/Email and password are required' });
    }

    let userEmail = username;
    let user = null;

    // Check if input is email or username
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (emailRegex.test(username)) {
      // Input is email
      user = await db.getUserByEmail(username);
      userEmail = username;
    } else {
      // Input is username, get user to find email
      user = await db.getUserByUsername(username);
      if (user) {
        userEmail = user.email;
      }
    }

    if (!user) {
      console.log('❌ User not found:', username);
      return res.status(401).json({ error: 'Invalid username/email or password' });
    }

    console.log('👤 Found user:', user.username, 'Email:', user.email);

    // Use Supabase Auth to sign in with email and password
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: userEmail,
      password: password
    });

    if (authError) {
      console.error('❌ Supabase Auth error:', authError.message);
      
      // Try legacy login for demo accounts
      if (username === 'john.doe' && password === 'password123') {
        console.log('🔑 Using legacy login for demo user');
        
        // Generate token for the session
        const token = generateToken(user);
        
        return res.json({
          success: true,
          message: 'Login successful',
          token,
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            company_name: user.company_name,
            role: user.role,
            email_verified: true
          }
        });
      }
      
      if (username === 'admin' && password === 'admin123') {
        console.log('🔑 Using legacy login for admin user');
        
        // Generate token for the session
        const token = generateToken(user);
        
        return res.json({
          success: true,
          message: 'Login successful',
          token,
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            company_name: user.company_name,
            role: user.role,
            email_verified: true
          }
        });
      }
      
      // Handle specific auth errors
      if (authError.message.includes('Email not confirmed')) {
        return res.status(403).json({ 
          error: 'Email not verified',
          message: 'Please verify your email before logging in. Check your inbox for the verification link.',
          code: 'EMAIL_NOT_VERIFIED'
        });
      }
      
      if (authError.message.includes('Invalid login credentials')) {
        return res.status(401).json({ error: 'Invalid username/email or password' });
      }
      
      return res.status(401).json({ error: 'Invalid username/email or password' });
    }

    console.log('✅ Supabase authentication successful');

    // Generate our own JWT token for the session
    const token = generateToken(user);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        company_name: user.company_name,
        role: user.role,
        email_verified: authData.user?.email_confirmed_at ? true : false
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password, company_name } = req.body;

    if (!username || !email || !password || !company_name) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    console.log('🔥 Creating user with Supabase Auth:', email);

    // Use Supabase Auth to create user with email verification
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: email,
      password: password,
      options: {
        emailRedirectTo: `${BASE_URL}/auth/confirm`,
        data: {
          username: username,
          company_name: company_name,
          role: 'user'
        }
      }
    });

    if (authError) {
      console.error('❌ Supabase Auth error:', authError);
      return res.status(400).json({ 
        error: authError.message || 'Registration failed'
      });
    }

    console.log('✅ Supabase user created:', authData.user?.id);

    // Create user profile in our users table
    if (authData.user) {
      try {
        await supabaseAdmin
          .from('users')
          .insert([{
            id: authData.user.id,
            username: username,
            email: email,
            company_name: company_name,
            role: 'user',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }]);

        console.log('✅ User profile created in database');
      } catch (dbError) {
        console.error('❌ Database error:', dbError);
        // Continue anyway, as the auth user was created
      }
    }

    res.status(201).json({
      success: true,
      message: authData.user?.email_confirmed_at 
        ? 'Registration successful! You can now sign in.' 
        : 'Registration successful! Please check your email to verify your account.',
      user: {
        id: authData.user?.id,
        email: authData.user?.email,
        username: username,
        company_name: company_name,
        role: 'user',
        email_verified: authData.user?.email_confirmed_at ? true : false
      },
      requiresVerification: !authData.user?.email_confirmed_at
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Dashboard API
app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
  try {
    const stats = await db.getDashboardStats(req.user.id);
    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/dashboard/recent-submissions', authenticateToken, async (req, res) => {
  try {
    const recentSubmissions = await db.getRecentSubmissions(req.user.id, 5);
    res.json({ success: true, data: recentSubmissions });
  } catch (error) {
    console.error('Recent submissions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// New endpoint for enhanced dashboard
app.get('/api/submissions/recent', authenticateToken, async (req, res) => {
  try {
    console.log('📱 Dashboard requesting recent submissions for user:', req.user.id);
    const recentSubmissions = await db.getRecentSubmissions(req.user.id, 10);
    console.log('📊 Found', recentSubmissions.length, 'recent submissions');
    res.json({ success: true, data: recentSubmissions });
  } catch (error) {
    console.error('Recent submissions error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Submissions API
app.get('/api/submissions', authenticateToken, async (req, res) => {
  try {
    const { status, search, startDate, endDate } = req.query;
    
    const filters = {};
    if (status && status !== 'all') {
      filters.status = status;
    }
    if (startDate) {
      filters.startDate = startDate;
    }
    if (endDate) {
      filters.endDate = endDate;
    }

    let userSubmissions = await db.getSubmissionsByUser(req.user.id, filters);

    // Search filter (client-side for now)
    if (search) {
      const searchLower = search.toLowerCase();
      userSubmissions = userSubmissions.filter(sub =>
        sub.period?.toLowerCase().includes(searchLower) ||
        sub.submission_type?.toLowerCase().includes(searchLower) ||
        (sub.reviewed_by && sub.reviewed_by.toLowerCase().includes(searchLower))
      );
    }

    res.json({ success: true, data: userSubmissions });
  } catch (error) {
    console.error('Submissions fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/submissions/:id', authenticateToken, async (req, res) => {
  try {
    const submission = await db.getSubmissionById(req.params.id);

    if (!submission || submission.user_id !== req.user.id) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    res.json({ success: true, data: submission });
  } catch (error) {
    console.error('Submission fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/submissions', authenticateToken, (req, res) => {
  try {
    const { period, type, formData } = req.body;

    if (!period || !type) {
      return res.status(400).json({ error: 'Period and type are required' });
    }

    const newSubmission = {
      id: `SUB${Date.now()}`,
      userId: req.user.id,
      period,
      type,
      submitted: new Date().toISOString().split('T')[0],
      status: 'pending',
      reviewedBy: null,
      reviewDate: null,
      comments: 'Submission received and queued for review.',
      formData: formData || {},
      documents: [],
      created: new Date().toISOString(),
      updated: new Date().toISOString()
    };

    submissions.push(newSubmission);

    res.status(201).json({
      success: true,
      message: 'Submission created successfully',
      data: newSubmission
    });
  } catch (error) {
    console.error('Submission creation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Documents API
app.get('/api/documents', authenticateToken, (req, res) => {
  try {
    const { category, search } = req.query;
    let userDocuments = documents.filter(doc => doc.userId === req.user.id);

    // Filter by category
    if (category && category !== 'all') {
      userDocuments = userDocuments.filter(doc => doc.category === category);
    }

    // Search filter
    if (search) {
      const searchLower = search.toLowerCase();
      userDocuments = userDocuments.filter(doc =>
        doc.name.toLowerCase().includes(searchLower) ||
        doc.category.toLowerCase().includes(searchLower)
      );
    }

    // Add formatted size
    const formattedDocuments = userDocuments.map(doc => ({
      ...doc,
      sizeFormatted: formatFileSize(doc.size)
    }));

    res.json({ success: true, data: formattedDocuments });
  } catch (error) {
    console.error('Documents fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/documents/upload', authenticateToken, upload.array('files', 10), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const uploadedDocs = req.files.map(file => {
      const newDoc = {
        id: uuidv4(),
        userId: req.user.id,
        name: file.originalname,
        category: req.body.category || 'other',
        type: getFileTypeFromExtension(file.originalname),
        size: file.size,
        originalName: file.originalname,
        filename: file.filename,
        modified: new Date().toISOString().split('T')[0],
        expiry: req.body.expiry || null,
        submissionId: req.body.submissionId || null
      };

      documents.push(newDoc);
      return { ...newDoc, sizeFormatted: formatFileSize(newDoc.size) };
    });

    res.status(201).json({
      success: true,
      message: 'Files uploaded successfully',
      data: uploadedDocs
    });
  } catch (error) {
    console.error('File upload error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/documents/:id', authenticateToken, (req, res) => {
  try {
    const docIndex = documents.findIndex(doc => 
      doc.id === req.params.id && doc.userId === req.user.id
    );

    if (docIndex === -1) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const doc = documents[docIndex];
    
    // Delete file from filesystem
    const filePath = path.join(__dirname, 'uploads', doc.filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    documents.splice(docIndex, 1);

    res.json({ success: true, message: 'Document deleted successfully' });
  } catch (error) {
    console.error('Document deletion error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin API
app.get('/api/admin/submissions', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { status, priority } = req.query;
    
    const filters = {};
    if (status && status !== 'all') {
      filters.status = status;
    }
    if (priority) {
      filters.priority = priority;
    }

    const allSubmissions = await db.getAllSubmissions(filters);
    res.json({ success: true, data: allSubmissions });
  } catch (error) {
    console.error('Admin submissions fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/admin/user-stats', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const stats = await db.getAdminStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('Admin user stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/admin/users', authenticateToken, requireAdmin, async (req, res) => {
  console.log('🔍 Admin users endpoint called');
  try {
    // Get all users (admin only)
    const users = await db.getAllUsers();
    console.log('📊 Fetched users count:', users?.length || 0);
    res.json({ success: true, data: users });
  } catch (error) {
    console.error('Admin users fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/admin/approve-submission', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { submissionId, status, checkedBy, verifiedBy, date } = req.body;
    
    const updateData = {
      status: 'approved',
      reviewed_by: checkedBy || req.user.username,
      reviewed_at: new Date().toISOString(),
      official_comments: `Approved by ${verifiedBy || req.user.username} on ${date || new Date().toISOString().split('T')[0]}`
    };

    const result = await db.updateSubmissionStatus(submissionId, 'approved', updateData);
    res.json({ success: true, message: 'Submission approved successfully', data: result });
  } catch (error) {
    console.error('Submission approval error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/admin/update-submission', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { submissionId, status, checkedBy, verifiedBy, date } = req.body;
    
    const updateData = {
      reviewed_by: checkedBy || req.user.username,
      reviewed_at: new Date().toISOString(),
      official_comments: `${status} by ${verifiedBy || req.user.username} on ${date || new Date().toISOString().split('T')[0]}`
    };

    const result = await db.updateSubmissionStatus(submissionId, status, updateData);
    res.json({ success: true, message: `Submission ${status} successfully`, data: result });
  } catch (error) {
    console.error('Submission update error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/admin/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { username, email, role } = req.body;
    
    const result = await db.updateUser(id, { username, email, role });
    res.json({ success: true, message: 'User updated successfully', data: result });
  } catch (error) {
    console.error('User update error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/admin/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await db.deleteUser(id);
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('User deletion error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/users/profile', authenticateToken, async (req, res) => {
  try {
    const user = await db.getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Remove sensitive data
    const { password_hash, ...userProfile } = user;
    res.json({ success: true, data: userProfile, ...userProfile });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/users/profile', authenticateToken, async (req, res) => {
  try {
    const updates = req.body;
    const result = await db.updateUser(req.user.id, updates);
    res.json({ success: true, message: 'Profile updated successfully', data: result });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/logout', authenticateToken, async (req, res) => {
  try {
    // In a JWT setup, logout is handled client-side by removing the token
    // Here we could optionally blacklist the token if we had a blacklist system
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/check-session', authenticateToken, async (req, res) => {
  try {
    // If we reach here, the token is valid
    res.json({ success: true, valid: true, user: req.user });
  } catch (error) {
    res.status(401).json({ success: false, valid: false });
  }
});

// Helper functions
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function getFileTypeFromExtension(filename) {
  const ext = path.extname(filename).toLowerCase();
  if (['.pdf'].includes(ext)) return 'pdf';
  if (['.doc', '.docx'].includes(ext)) return 'doc';
  if (['.xls', '.xlsx'].includes(ext)) return 'excel';
  if (['.jpg', '.jpeg', '.png'].includes(ext)) return 'image';
  return 'other';
}

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Error:', error);
  
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large. Maximum size is 10MB.' });
    }
  }
  
  res.status(500).json({ error: 'Internal server error' });
});

// Compliance Form Submission API
app.post('/api/compliance/submit', authenticateToken, async (req, res) => {
  try {
    console.log('📝 Compliance submission received from user:', req.user.username);
    console.log('📋 Submission data keys:', Object.keys(req.body));

    const submissionData = {
      id: uuidv4(),
      user_id: req.user.id,
      username: req.user.username,
      company_name: req.user.company_name || 'Unknown Company',
      form_data: req.body,
      status: 'pending',
      submitted_at: new Date().toISOString(),
      reviewed_at: null,
      reviewer_id: null,
      comments: null
    };

    // Store in database (using Supabase)
    try {
      const result = await db.createComplianceSubmission(submissionData);
      console.log('✅ Compliance submission saved to database:', result?.id);
      
      res.status(201).json({
        success: true,
        message: 'Compliance form submitted successfully',
        data: {
          submissionId: result?.id || submissionData.id,
          status: 'pending',
          submittedAt: submissionData.submitted_at
        }
      });
    } catch (dbError) {
      console.error('❌ Database error saving compliance submission:', dbError);
      
      // Fallback to in-memory storage for development
      const fallbackSubmission = {
        ...submissionData,
        id: submissionData.id,
        type: 'compliance_return'
      };
      
      // Add to in-memory submissions array if it exists
      if (typeof submissions !== 'undefined') {
        submissions.push(fallbackSubmission);
      }
      
      res.status(201).json({
        success: true,
        message: 'Compliance form submitted successfully (stored in memory)',
        data: {
          submissionId: submissionData.id,
          status: 'pending',
          submittedAt: submissionData.submitted_at
        }
      });
    }
  } catch (error) {
    console.error('❌ Error processing compliance submission:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to submit compliance form'
    });
  }
});

// Serve main files from root (like index.html) - AFTER API routes
app.use(express.static(__dirname));

// 404 handler for both API and HTML routes (must be LAST)
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API endpoint not found' });
  }
  res.status(404).sendFile(path.join(__dirname, 'shared', 'login.html'));
});

// Demo user seeding function
async function seedDemoUsers() {
  try {
    // Delete existing demo users first to ensure fresh creation
    console.log('🔄 Resetting demo users...');
    
    // Delete existing demo users to recreate them with proper passwords
    try {
      await db.deleteUserByUsername('john.doe');
      await db.deleteUserByUsername('admin');
      console.log('🗑️  Deleted existing demo users');
    } catch (error) {
      console.log('ℹ️  No existing demo users to delete');
    }
    
    // Create demo user
    try {
      await db.createUser({
        username: 'john.doe',
        email: 'john.doe@demo.com',
        password: 'password123',
        role: 'user',
        company_name: 'Demo Company Inc.'
      });
      console.log('✅ Demo user created: john.doe');
    } catch (error) {
      console.error('Error creating user:', error);
      if (error.code === '23505') {
        console.log('ℹ️  Demo user john.doe already exists');
      } else {
        throw error;
      }
    }
    
    // Create demo admin
    try {
      await db.createUser({
        username: 'admin',
        email: 'admin@demo.com',
        password: 'admin123',
        role: 'admin',
        company_name: 'SEZA Admin'
      });
      console.log('✅ Demo admin created: admin');
    } catch (error) {
      console.error('Error creating user:', error);
      if (error.code === '23505') {
        console.log('ℹ️  Demo admin already exists');
      } else {
        throw error;
      }
    }
  } catch (error) {
    console.error('❌ Error seeding demo users:', error);
  }
}

// Demo submission seeding function
async function seedDemoSubmissions() {
  try {
    console.log('🔄 Creating demo submissions...');
    
    // Get the demo user
    const demoUser = await db.getUserByUsername('john.doe');
    if (!demoUser) {
      console.log('⚠️  Demo user not found, skipping submission seeding');
      return;
    }

    // Create sample submissions with different statuses
    const submissions = [
      {
        user_id: demoUser.id,
        company_name: 'Demo Company Inc.',
        submission_details: JSON.stringify({
          complianceType: 'Environmental Compliance',
          reportingPeriod: '2024-Q4',
          wasteManagement: {
            hazardousWaste: '250 kg',
            nonHazardousWaste: '1500 kg',
            recyclingRate: '75%'
          },
          environmentalMetrics: {
            carbonEmissions: '45.2 tons CO2',
            waterUsage: '12,500 liters',
            energyConsumption: '85,400 kWh'
          },
          certifications: ['ISO 14001', 'OHSAS 18001'],
          complianceOfficer: 'John Doe',
          submissionDate: new Date().toISOString().split('T')[0]
        }),
        status: 'pending',
        submitted_at: new Date().toISOString()
      },
      {
        user_id: demoUser.id,
        company_name: 'Demo Company Inc.',
        submission_details: JSON.stringify({
          complianceType: 'Safety Compliance',
          reportingPeriod: '2024-Q3',
          safetyMetrics: {
            incidentCount: '2',
            nearMissCount: '8',
            safetyTrainingHours: '240 hours'
          },
          equipmentInspections: {
            completed: '95%',
            overdue: '5%'
          },
          certifications: ['OSHA Compliance'],
          complianceOfficer: 'John Doe',
          submissionDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        }),
        status: 'approved',
        submitted_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        checked_by: 'admin',
        verified_by: 'admin',
        review_date: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        user_id: demoUser.id,
        company_name: 'Demo Company Inc.',
        submission_details: JSON.stringify({
          complianceType: 'Financial Compliance',
          reportingPeriod: '2024-Q2',
          financialMetrics: {
            revenue: '$2,500,000',
            expenses: '$1,800,000',
            taxLiability: '$175,000'
          },
          auditStatus: 'Completed',
          certifications: ['SOX Compliance'],
          complianceOfficer: 'John Doe',
          submissionDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        }),
        status: 'rejected',
        submitted_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        checked_by: 'admin',
        verified_by: 'admin',
        review_date: new Date(Date.now() - 58 * 24 * 60 * 60 * 1000).toISOString(),
        comments: 'Incomplete documentation. Please resubmit with all required financial statements and audit reports.'
      }
    ];

    for (const submission of submissions) {
      try {
        await db.createSubmission(submission);
        console.log(`✅ Demo submission created: ${JSON.parse(submission.submission_details).complianceType}`);
      } catch (error) {
        if (error.code === '23505') {
          console.log(`ℹ️  Demo submission already exists: ${JSON.parse(submission.submission_details).complianceType}`);
        } else {
          console.error('Error creating demo submission:', error);
        }
      }
    }
  } catch (error) {
    console.error('❌ Error seeding demo submissions:', error);
  }
}

// Start server
app.listen(PORT, async () => {
  console.log(`🚀 SEZA Compliance Portal server running on http://localhost:${PORT}`);
  
  // Commented out demo seeding due to database schema issues
  // await seedDemoUsers();
  // await seedDemoSubmissions();
});

module.exports = app;
