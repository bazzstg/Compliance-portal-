// Email service for sending verification emails
// For production, replace with actual email service (SendGrid, Mailgun, etc.)

class EmailService {
    constructor() {
        // In production, configure with real email service
        this.emailEnabled = false; // Set to true when email service is configured
    }

    async sendVerificationEmail(email, verificationToken, userName) {
        try {
            // For development, just log the verification link
            const verificationLink = `${process.env.BASE_URL || 'http://localhost:3000'}/verify-email?token=${verificationToken}`;
            
            console.log('\n📧 EMAIL VERIFICATION REQUIRED');
            console.log('================================');
            console.log(`To: ${email}`);
            console.log(`Name: ${userName}`);
            console.log(`Verification Link: ${verificationLink}`);
            console.log('================================\n');
            
            if (this.emailEnabled) {
                // TODO: Implement actual email sending
                // Example with nodemailer:
                // await this.transporter.sendMail({
                //     from: process.env.FROM_EMAIL,
                //     to: email,
                //     subject: 'Verify Your SEZA Account',
                //     html: this.getVerificationEmailTemplate(userName, verificationLink)
                // });
                return { success: true, method: 'email' };
            } else {
                // Development mode - just log
                return { success: true, method: 'console' };
            }
        } catch (error) {
            console.error('Error sending verification email:', error);
            return { success: false, error: error.message };
        }
    }

    getVerificationEmailTemplate(userName, verificationLink) {
        return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Verify Your SEZA Account</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #3b82f6; color: white; padding: 20px; text-align: center; }
                .content { padding: 30px; background: #f9f9f9; }
                .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Welcome to SEZA Compliance Portal</h1>
                </div>
                <div class="content">
                    <h2>Hello ${userName},</h2>
                    <p>Thank you for registering with the SEZA Compliance Portal. To complete your registration and activate your account, please verify your email address by clicking the button below:</p>
                    
                    <a href="${verificationLink}" class="button">Verify Email Address</a>
                    
                    <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
                    <p style="word-break: break-all; color: #3b82f6;">${verificationLink}</p>
                    
                    <p><strong>Important:</strong> This verification link will expire in 24 hours for security reasons.</p>
                    
                    <p>If you didn't create an account with us, please ignore this email.</p>
                    
                    <p>Best regards,<br>SEZA Compliance Portal Team</p>
                </div>
                <div class="footer">
                    <p>&copy; 2024 SEZA Compliance Portal. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
        `;
    }

    async sendPasswordResetEmail(email, resetToken, userName) {
        try {
            const resetLink = `${process.env.BASE_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
            
            console.log('\n🔐 PASSWORD RESET REQUEST');
            console.log('===========================');
            console.log(`To: ${email}`);
            console.log(`Name: ${userName}`);
            console.log(`Reset Link: ${resetLink}`);
            console.log('===========================\n');
            
            if (this.emailEnabled) {
                // TODO: Implement actual email sending for password reset
                return { success: true, method: 'email' };
            } else {
                return { success: true, method: 'console' };
            }
        } catch (error) {
            console.error('Error sending password reset email:', error);
            return { success: false, error: error.message };
        }
    }
}

module.exports = new EmailService();
