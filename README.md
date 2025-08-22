# SEZA Compliance Portal

A complete web application for managing SEZA compliance forms and submissions with Node.js backend and HTML frontend.

## Features

- **User Authentication** - Secure login/logout with JWT tokens
- **Dashboard** - Real-time statistics and recent submissions overview
- **Submissions Management** - Create, view, and track compliance form submissions
- **Document Management** - Upload, organize, and manage compliance documents
- **Admin Panel** - Review and approve/reject submissions (for SEZA officials)
- **Responsive Design** - Works on desktop, tablet, and mobile devices

## Installation

### Prerequisites

- Node.js (version 14 or higher)
- npm (comes with Node.js)
- Supabase account and project

### Setup

1. **Clone or Download** the project files to your computer

2. **Navigate** to the project directory:
   ```bash
   cd "Test portal"
   ```

3. **Create Supabase Project**:
   - Go to [supabase.com](https://supabase.com) and create a new project
   - Note down your project URL and API keys
   - Go to SQL Editor in your Supabase dashboard
   - Copy and run the SQL from `database/schema.sql` to create the database structure

4. **Environment Configuration**:
   - Copy `.env.example` to `.env`
   - Update the following in your `.env` file:
   ```env
   SUPABASE_URL=your-supabase-project-url
   SUPABASE_ANON_KEY=your-supabase-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
   JWT_SECRET=your-secure-jwt-secret
   ```

5. **Install Dependencies**:
   ```bash
   npm install
   ```

## Running the Application

### Development Mode (with auto-restart)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:3000`

## Usage

### Access the Portal

1. **Login Page**: `http://localhost:3000/` (redirects to login)
2. **Dashboard**: `http://localhost:3000/dashboard`
3. **Admin Panel**: `http://localhost:3000/admin`

### Demo Credentials

#### User Account (Enterprise)
- **Username**: `john.doe`
- **Password**: `password123`
- **Access**: Dashboard, Submissions, Documents

#### Admin Account (SEZA Official)
- **Username**: `admin`
- **Password**: `admin123`
- **Access**: Admin Panel, Review Center, All features

### Available Routes

- `/` - Login page
- `/dashboard` - User dashboard
- `/submissions` - Submissions management
- `/documents` - Document center
- `/form` - Compliance form
- `/admin` - Admin review center

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Dashboard
- `GET /api/dashboard/stats` - Dashboard statistics
- `GET /api/dashboard/recent-submissions` - Recent submissions

### Submissions
- `GET /api/submissions` - Get user submissions
- `GET /api/submissions/:id` - Get specific submission
- `POST /api/submissions` - Create new submission

### Documents
- `GET /api/documents` - Get user documents
- `POST /api/documents/upload` - Upload documents
- `DELETE /api/documents/:id` - Delete document

### Admin (Requires admin role)
- `GET /api/admin/submissions` - Get all submissions for review
- `PUT /api/admin/submissions/:id/review` - Approve/reject submission

## File Structure

```
Test portal/
├── server.js              # Main Node.js server
├── package.json           # Node.js dependencies
├── .env.example           # Environment variables template
├── config/
│   └── supabase.js        # Supabase client configuration
├── services/
│   └── database.js        # Database service layer
├── database/
│   └── schema.sql         # Supabase database schema
├── js/
│   └── api.js             # Frontend API client
├── uploads/               # File upload directory (created automatically)
├── index.html             # Dashboard page
├── login.html             # Login page
├── submissions.html       # Submissions management
├── documents.html         # Document center
├── admin.html             # Admin review center
├── Compliance form.html   # Original compliance form
└── README.md             # This file
```

## Features by Page

### Login Page (`/`)
- Secure authentication
- Demo credential buttons
- Auto-redirect if already logged in
- Role-based redirection (admin vs user)

### Dashboard (`/dashboard`)
- Statistics cards (submissions, pending, approved, documents)
- Recent submissions table
- Quick action buttons
- User profile information

### Submissions (`/submissions`)
- Filter by status (All, Approved, Pending, Rejected, Drafts)
- Search functionality
- Date range filtering
- View submission details
- Download submissions

### Documents (`/documents`)
- File upload with drag & drop
- Document categorization
- Storage usage tracking
- Expiry date management
- Document preview and download

### Admin Panel (`/admin`)
- Review queue for submissions
- Approve/reject submissions
- Priority filtering
- Submission statistics
- User information for each submission

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting (100 requests per 15 minutes)
- File upload validation and size limits
- Helmet.js security headers
- CORS enabled for cross-origin requests

## Data Storage

This application uses **Supabase** as the database backend:

### Database Features
- **PostgreSQL Database**: Robust, scalable SQL database
- **Real-time Subscriptions**: Live updates for data changes
- **Row Level Security (RLS)**: Built-in security for data access
- **User Authentication**: Built-in auth with JWT tokens
- **File Storage**: Supabase Storage for document uploads

### Database Schema
The application uses the following main tables:
- `users` - User accounts and profiles
- `submissions` - Compliance form submissions
- `documents` - Uploaded documents and certificates
- `audit_logs` - System activity tracking

### Setting Up Supabase

1. **Create Project**: Go to [supabase.com](https://supabase.com) and create a new project
2. **Get Credentials**: Copy your project URL and API keys from Settings > API
3. **Run Schema**: Execute the SQL in `database/schema.sql` in your Supabase SQL Editor
4. **Configure Environment**: Update your `.env` file with Supabase credentials

### Migration from In-Memory Storage
The application previously used in-memory arrays for demo purposes. With Supabase integration:
- Data persists between server restarts
- Multiple users can access the system simultaneously
- Data is backed up and secured automatically
- Real-time updates across multiple clients

## Customization

### Adding New Features

1. **Backend**: Add new routes in `server.js`
2. **Frontend**: Create new HTML pages and update `js/api.js`
3. **Navigation**: Update navigation links in existing pages

### Styling

- Uses Tailwind CSS for styling
- Custom CSS can be added in `<style>` sections
- Icons from Font Awesome 6.0.0

### Configuration

Edit these values in `server.js`:
- `PORT`: Server port (default: 3000)
- `JWT_SECRET`: JWT signing secret (change for production)
- File upload limits and allowed types

## Troubleshooting

### Common Issues

1. **Port Already in Use**:
   ```bash
   # Kill process on port 3000
   npx kill-port 3000
   ```

2. **Permission Issues**:
   ```bash
   # Run with administrator privileges on Windows
   # Or use sudo on macOS/Linux
   ```

3. **Module Not Found**:
   ```bash
   # Reinstall dependencies
   rm -rf node_modules
   npm install
   ```

### Error Messages

- **"Access token required"**: Login session expired, please login again
- **"Invalid file type"**: Only PDF, DOC, XLS, and image files are allowed
- **"File too large"**: Maximum file size is 10MB

## Development

### Running in Development

```bash
# Install nodemon for auto-restart
npm install -g nodemon

# Run with auto-restart
npm run dev
```

### Adding Dependencies

```bash
# Add new package
npm install package-name

# Add development dependency
npm install --save-dev package-name
```

## Production Deployment

### Environment Variables

Create a `.env.production` file (already done in this repo):
```env
# Supabase Configuration
SUPABASE_URL=${SUPABASE_URL}
SUPABASE_ANON_KEY=${SUPABASE_ANON_KEY}
SUPABASE_SERVICE_ROLE_KEY=${SUPABASE_SERVICE_ROLE_KEY}

# Server Configuration
PORT=${PORT}
NODE_ENV=production
BASE_URL=${BASE_URL}

# JWT Configuration
JWT_SECRET=${JWT_SECRET}
JWT_EXPIRES_IN=24h
```

### Deployment Options

#### Option 1: Render (Recommended)

1. **Create a Render Account**
   - Sign up at [render.com](https://render.com)

2. **Create a New Web Service**
   - Click "New" > "Web Service"
   - Connect to your GitHub repository or upload the code directly

3. **Configure the Web Service**
   - Name: `seza-compliance-portal` (or your preferred name)
   - Environment: `Node`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Select the appropriate instance type (Free tier is fine for testing)

4. **Set Environment Variables**
   - Add all variables from your `.env.production` file:
     - `SUPABASE_URL`: Your Supabase URL
     - `SUPABASE_ANON_KEY`: Your Supabase anonymous key
     - `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase service role key
     - `JWT_SECRET`: A secure JWT secret
     - `NODE_ENV`: Set to `production`
     - `BASE_URL`: Your Render app URL (e.g., `https://seza-compliance-portal.onrender.com`)
     - `FRONTEND_URL`: Same as BASE_URL

5. **Deploy**
   - Click "Create Web Service"
   - Wait for the deployment to complete

#### Option 2: Vercel

1. **Create a Vercel Account**
   - Sign up at [vercel.com](https://vercel.com)

2. **Import Your Project**
   - Click "Add New" > "Project" and import from your repository

3. **Configure the Project**
   - Framework Preset: Other
   - Build Command: `npm install`
   - Output Directory: `.` (root directory)
   - Install Command: `npm install`
   - Development Command: `npm run dev`

4. **Environment Variables**
   - Add all variables from your `.env.production` file

5. **Deploy**
   - Click "Deploy"

#### Option 3: Self-Hosting with PM2

For VPS or dedicated servers:

```bash
# Install PM2
npm install -g pm2

# Start your application with PM2
pm2 start server.js --name "seza-portal"

# Make PM2 start on boot
pm2 save
pm2 startup

# Monitor your app
pm2 monit
```

## Support

For technical support or questions:
- Check the browser console for error messages
- Review the server logs in the terminal
- Ensure all dependencies are properly installed

## License

MIT License - Feel free to modify and distribute.

---

**SEZA Compliance Portal** - Streamlining compliance management for Special Economic Zones
