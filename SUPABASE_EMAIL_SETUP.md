# Supabase Email Authentication Setup

## Problem
You're getting `localhost:3000/#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired` after email confirmation.

## Solution Steps

### 1. Configure Supabase Dashboard Settings

1. Go to your Supabase Dashboard
2. Navigate to **Authentication** → **Settings**
3. Configure the following URLs:

**Site URL:**
```
http://localhost:3000
```

**Redirect URLs:**
```
http://localhost:3000/auth/confirm
http://localhost:3000/login
```

### 2. Email Templates (Optional)

Go to **Authentication** → **Email Templates** and customize the confirmation email template if needed.

### 3. Test the Flow

1. **Sign up** with a new email address
2. **Check your email** for the confirmation link
3. **Click the confirmation link** - it should redirect to `/auth/confirm`
4. You should be redirected to login with a success message

### 4. Troubleshooting

If you still get errors:

1. **Check the email link format** - it should contain `token_hash` and `type=signup`
2. **Verify the link hasn't expired** - Supabase links expire after 1 hour by default
3. **Check server logs** for any errors in the `/auth/confirm` route

### 5. Production Settings

For production, update the URLs to your domain:
- Site URL: `https://yourdomain.com`
- Redirect URLs: `https://yourdomain.com/auth/confirm`

## Current Configuration

The server is now configured to:
- ✅ Set proper redirect URL during signup (`emailRedirectTo`)
- ✅ Handle email confirmation at `/auth/confirm`
- ✅ Update user verification status in database
- ✅ Redirect to login with success message

## Testing

To test if everything is working:

1. Start the server: `node server.js`
2. Go to `http://localhost:3000/signup`
3. Fill out the form and submit
4. Check your email and click the confirmation link
5. You should be redirected to login with "Email verified successfully!" message
