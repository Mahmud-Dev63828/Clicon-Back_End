exports.registrationTemplate = (name, otp, expireTime, flink) => {
  return `
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Email Verification</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      background-color: #f6f8fa;
      margin: 0;
      padding: 0;
    }
    .container {
      max-width: 600px;
      margin: 30px auto;
      background: #ffffff;
      border-radius: 12px;
      box-shadow: 0 4px 10px rgba(0,0,0,0.08);
      padding: 30px;
    }
    h2 {
      text-align: center;
      color: #4a148c;
    }
    .otp-box {
      background: #f3e5f5;
      border: 2px dashed #6a1b9a;
      color: #4a148c;
      font-size: 24px;
      font-weight: bold;
      text-align: center;
      padding: 15px;
      border-radius: 10px;
      margin: 20px 0;
      letter-spacing: 5px;
    }
    p {
      font-size: 15px;
      color: #333;
      line-height: 1.6;
    }
    .btn {
      display: inline-block;
      padding: 12px 24px;
      background-color: #6a1b9a;
      color: #ffffff !important;
      text-decoration: none;
      font-size: 16px;
      font-weight: bold;
      border-radius: 8px;
      text-align: center;
      margin: 20px auto;
      display: block;
      width: fit-content;
    }
    .btn:hover {
      background-color: #4a148c;
    }
    .footer {
      margin-top: 30px;
      font-size: 13px;
      text-align: center;
      color: #777;
    }
  </style>
</head>
<body>
  <div class="container">
    <h2>Email Verification</h2>
    <p>Hello <strong>{{name}}</strong>,</p>
    <p>Thank you for registering with us. Please use the following One-Time Password (OTP) to complete your registration:</p>
    
    <div class="otp-box">{{otp}}</div>
    
    <p>This OTP is valid for <strong>{{expiryTime}} minutes</strong>. If you did not request this, you can safely ignore this email.</p>
    
    <a href="{{verifyLink}}" class="btn">Verify Now</a>
    
    <p>Best regards,<br/>The Team at {{companyName}}</p>
    
    <div class="footer">
      &copy; {{year}} {{companyName}}. All rights reserved.
    </div>
  </div>
</body>
</html>
`
    .replace(/{{name}}/, name)
    .replace(/{{otp}}/, otp)
    .replace(/{{expiryTime}}/, expireTime)
    .replace(/{{verifyLink}}/, flink)
    .replace(/{{companyName}}/, "Mern")
    .replace(/{{year}}/, new Date().getFullYear());
};
exports.resentTemplate = (name, otp, expireTime, flink) => {
  return `
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Resend Otp</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      background-color: #f6f8fa;
      margin: 0;
      padding: 0;
    }
    .container {
      max-width: 600px;
      margin: 30px auto;
      background: #ffffff;
      border-radius: 12px;
      box-shadow: 0 4px 10px rgba(0,0,0,0.08);
      padding: 30px;
    }
    h2 {
      text-align: center;
      color: #4a148c;
    }
    .otp-box {
      background: #f3e5f5;
      border: 2px dashed #6a1b9a;
      color: #4a148c;
      font-size: 24px;
      font-weight: bold;
      text-align: center;
      padding: 15px;
      border-radius: 10px;
      margin: 20px 0;
      letter-spacing: 5px;
    }
    p {
      font-size: 15px;
      color: #333;
      line-height: 1.6;
    }
    .btn {
      display: inline-block;
      padding: 12px 24px;
      background-color: #6a1b9a;
      color: #ffffff !important;
      text-decoration: none;
      font-size: 16px;
      font-weight: bold;
      border-radius: 8px;
      text-align: center;
      margin: 20px auto;
      display: block;
      width: fit-content;
    }
    .btn:hover {
      background-color: #4a148c;
    }
    .footer {
      margin-top: 30px;
      font-size: 13px;
      text-align: center;
      color: #777;
    }
  </style>
</head>
<body>
  <div class="container">
    <h2>Email Verification</h2>
    <p>Hello <strong>{{name}}</strong>,</p>
    <p>Thank you for registering with us. Please use the following One-Time Password (OTP) to complete your registration:</p>
    
    <div class="otp-box">{{otp}}</div>
    
    <p>This OTP is valid for <strong>{{expiryTime}} minutes</strong>. If you did not request this, you can safely ignore this email.</p>
    
    <a href="{{verifyLink}}" class="btn">Verify Now</a>
    
    <p>Best regards,<br/>The Team at {{companyName}}</p>
    
    <div class="footer">
      &copy; {{year}} {{companyName}}. All rights reserved.
    </div>
  </div>
</body>
</html>
`
    .replace(/{{name}}/, name)
    .replace(/{{otp}}/, otp)
    .replace(/{{expiryTime}}/, expireTime)
    .replace(/{{verifyLink}}/, flink)
    .replace(/{{companyName}}/, "Mern")
    .replace(/{{year}}/, new Date().getFullYear());
};

exports.resetPasswordTemplate = (name, flink) => {
  return `
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Password Reset</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      background-color: #f6f8fa;
      margin: 0;
      padding: 0;
    }
    .container {
      max-width: 600px;
      margin: 30px auto;
      background: #ffffff;
      border-radius: 12px;
      box-shadow: 0 4px 10px rgba(0,0,0,0.08);
      padding: 30px;
    }
    h2 {
      text-align: center;
      color: #b71c1c;
    }
    .otp-box {
      background: #ffebee;
      border: 2px dashed #c62828;
      color: #b71c1c;
      font-size: 24px;
      font-weight: bold;
      text-align: center;
      padding: 15px;
      border-radius: 10px;
      margin: 20px 0;
      letter-spacing: 5px;
    }
    p {
      font-size: 15px;
      color: #333;
      line-height: 1.6;
    }
    .btn {
      display: inline-block;
      padding: 12px 24px;
      background-color: #c62828;
      color: #ffffff !important;
      text-decoration: none;
      font-size: 16px;
      font-weight: bold;
      border-radius: 8px;
      text-align: center;
      margin: 20px auto;
      display: block;
      width: fit-content;
    }
    .btn:hover {
      background-color: #b71c1c;
    }
    .footer {
      margin-top: 30px;
      font-size: 13px;
      text-align: center;
      color: #777;
    }
  </style>
</head>
<body>
  <div class="container">
    <h2>Password Reset Request</h2>
    <p>Hello <strong>{{name}}</strong>,</p>
    <p>We received a request to reset your password. Please use the following One-Time Password (OTP) to continue:</p>
    
    <div class="otp-box">{{otp}}</div>
    
    <p>This OTP is valid for <strong>{{expiryTime}} minutes</strong>. If you did not request a password reset, you can safely ignore this email.</p>
    
    <a href="{{resetLink}}" class="btn">Reset Password</a>
    
    <p>Stay secure,<br/>The Team at {{companyName}}</p>
    
    <div class="footer">
      &copy; {{year}} {{companyName}}. All rights reserved.
    </div>
  </div>
</body>
</html>
`
    .replace(/{{name}}/, name)
    .replace(/{{otp}}/, "")
    .replace(/{{expiryTime}}/, "")
    .replace(/{{resetLink}}/, flink)
    .replace(/{{companyName}}/, "Mern")
    .replace(/{{year}}/, new Date().getFullYear());
};
