-- Add email verification fields to the users table
-- Run this in your Supabase SQL Editor to add email verification support

-- Add email verification columns to users table
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS verification_token VARCHAR(255),
ADD COLUMN IF NOT EXISTS verification_expires TIMESTAMP WITH TIME ZONE;

-- Create index for verification token lookups
CREATE INDEX IF NOT EXISTS idx_users_verification_token ON public.users(verification_token);

-- Create index for email verification status
CREATE INDEX IF NOT EXISTS idx_users_email_verified ON public.users(email_verified);

-- Update existing admin users to be email verified
UPDATE public.users 
SET email_verified = TRUE 
WHERE role = 'admin';

-- Optional: Check the updated structure
-- SELECT username, email, email_verified, verification_token IS NOT NULL as has_token, role 
-- FROM public.users;
