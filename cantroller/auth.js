const User = require("../models/User");
const nodemailer = require("nodemailer");
const crypto = require("crypto");
require("dotenv").config();

// Register User
exports.register = async (req, res) => {
  const { name, email, phone, password } = req.body;

  try {
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    user = await User.create({ name, email, phone, password });
    const token = await user.generateToken();

    res.status(201).cookie("token", token, {
      expires: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      httpOnly: true,
    }).json({ success: true, user, token });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
// Login User
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");

    if (!user) return res.status(400).json({ success: false, message: "User does not exist" });

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(400).json({ success: false, message: "Incorrect password" });

    const token = await user.generateToken();
    res.status(200).cookie("token", token, {
      expires: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      httpOnly: true,
    }).json({ success: true, user, token });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Logout User
exports.logout = async (req, res) => {
  try {
    res.status(200).cookie("token", null, { expires: new Date(Date.now()), httpOnly: true })
      .json({ success: true, message: "Logged out successfully" });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get User Profile
exports.myProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Forgot Password
const sendEmail = require("../utils/sendEmail");

exports.forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Generate Reset Token
    const resetPasswordToken = user.getResetPasswordToken();

    await user.save();

    // Reset Password URL
    const resetUrl = `https://sevenwonder.in/reset-password/${resetPasswordToken}`;

    // HTML Email Template
    const message = `
     <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Password Reset</title>
    <style>
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
        }

        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 0;
            background-color: #f4f4f4;
            color: #333;
            text-align: center;
        }
        .email-container {
            max-width: 600px;
            margin: 30px auto;
            background-color: #ffffff;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 0 15px rgba(0, 0, 0, 0.1);
            animation: fadeIn 0.8s ease-in-out;
        }
        .email-header {
            background-color: #ff6f61;
            padding: 20px;
        }
        .email-header h1 {
            color: #ffffff;
            margin: 0;
            font-size: 26px;
            animation: fadeIn 1s ease-in-out;
        }
        .email-body {
            padding: 30px;
            font-size: 16px;
            line-height: 1.6;
            animation: fadeIn 1.2s ease-in-out;
        }
        .button-container {
            margin: 30px 0;
            animation: fadeIn 1.5s ease-in-out;
        }
        .reset-button {
            display: inline-block;
            background-color: #ff6f61;
            color: #ffffff;
            text-decoration: none;
            padding: 12px 30px;
            border-radius: 6px;
            font-weight: bold;
            font-size: 16px;
            transition: 0.3s;
        }
        .reset-button:hover {
            background-color: #e65347;
        }
        .email-footer {
            background-color: #f4f4f4;
            padding: 15px;
            font-size: 12px;
            color: #666;
            animation: fadeIn 1.8s ease-in-out;
        }
        .security-note {
            margin-top: 20px;
            padding: 15px;
            background-color: #fff3cd;
            border-left: 5px solid #ff6f61;
            font-size: 14px;
            animation: fadeIn 2s ease-in-out;
        }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="email-header">
            <h1>Yo ${user.name}, Forgot Your Password? No Worries! 🔑</h1>
        </div>
        <div class="email-body">
            <p>Hey buddy, looks like you need a password reset. Happens to the best of us! Just hit the button below and we’ll get you back in action. 🚀</p>
            <div class="button-container">
                <a href="${resetUrl}" class="reset-button">Fix My Password</a>
            </div>
            <p>⚠️ Quick heads-up: This link expires in 24 hours. If you didn’t ask for this, no stress—just ignore it. But if you think something’s fishy, drop us a line at <a href="mailto:support@sevenwonder.in">support@sevenwonder.in</a>.</p>
            <div class="security-note">
                <p><strong>Friendly Tip:</strong> This reset link is a one-time deal. Once you’re back in, maybe set a password you won’t forget this time? Just sayin’. 😜</p>
            </div>
            <p>Catch you on the flip side!<br><strong>Your pals at Seven Wonders ✌️</strong></p>
        </div>
    </div>
</body>
</html>
    `;

    try {
      await sendEmail({
        email: user.email,
        subject: "Reset Your Password - Basaani",
        message,
      });

      res.status(200).json({
        success: true,
        message: `A password reset link has been sent to ${user.email}. Please check your inbox.`,
      });
    } catch (error) {
      // If email fails, clear reset token
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save();

      res.status(500).json({
        success: false,
        message: "Failed to send email. Please try again.",
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};



exports.resetPassword = async (req, res) => {
  try {
    const { password, confirmPassword } = req.body;

    // Validate password inputs
    if (!password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Please provide both password and confirm password",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    // Hash token received from URL
    const resetPasswordToken = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");

    // Find user with valid token and expiry time
    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Token is invalid or has expired",
      });
    }

    // Update user's password
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password has been updated successfully. Redirecting to login...",
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



