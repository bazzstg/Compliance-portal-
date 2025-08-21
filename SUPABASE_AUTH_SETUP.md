# Supabase Authentication Configuration

## Issue
You're getting `access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired` after email confirmation.

## Solution
You need to configure the redirect URLs in your Supabase dashboard:

### 1. Go to Supabase Dashboard
1. Open https://app.supabase.com
2. Go to your project
3. Navigate to Authentication > URL Configuration

### 2. Add Redirect URLs
Add these URLs to your **Redirect URLs** section:

**For Development:**
```
http://localhost:3000/auth/confirm
http://localhost:3000/login
```

**For Production (when deployed):**
```
https://yourdomain.com/auth/confirm
https://yourdomain.com/login
```

### 3. Site URL Configuration
Set your **Site URL** to:
- Development: `http://localhost:3000`
- Production: `https://yourdomain.com`

### 4. Additional Settings
In Authentication > Settings, ensure:
- **Enable email confirmations** is checked
- **Email confirmation** redirect URL is set to: `http://localhost:3000/auth/confirm`

## How It Works
1. User signs up
2. Supabase sends confirmation email with link to `/auth/confirm`
3. Our server handles the confirmation and redirects to login with success message
4. User can then log in normally

## Testing
After configuration:
1. Sign up with a new email
2. Check your email for confirmation link
3. Click the link - it should redirect to login with success message
4. Log in with your credentials
