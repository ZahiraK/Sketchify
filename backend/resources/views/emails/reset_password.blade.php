<!DOCTYPE html>
<html>
<head>
    <title>Reset Your Password</title>
</head>
<body style="font-family: Arial, sans-serif; text-align: center; padding: 20px;">
    <h2>Sketchify Password Reset</h2>
    <p>You are receiving this email because we received a password reset request for your account.</p>
    
    <a href="http://localhost:5173/reset-password?token={{ $token }}&email={{ $email }}" 
       style="display: inline-block; background-color: #6366f1; color: white; padding: 12px 25px; text-decoration: none; border-radius: 8px; margin: 20px 0; font-weight: bold;">
        Reset Password
    </a>

    <p>If you did not request a password reset, no further action is required.</p>
</body>
</html>