const Contact = require('../models/Contact');
const Emails = require("../models/Emails");
const express = require("express");
const nodemailer = require("nodemailer");
require("dotenv").config();

// Create a new contact
exports.newContact = async (req, res) => {
    try {
        const { name, email, phone, company, message } = req.body;

        // Ensure all required fields are provided
        if (!name || !email || !phone || !message) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields: name, email, phone, and message."
            });
        }

        // Create a new contact in the database
        const contact = await Contact.create({
            name,
            email,
            phone,
            company,
            message,
        });

        // Send a success response
        res.status(201).json({
            success: true,
            contact
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            success: false,
            message: "Server error. Please try again later."
        });
    }
};

// Get all contacts
exports.getContacts = async (req, res) => {
    try {
        // Fetch all contacts from the database, sorted by date in descending order
        const contacts = await Contact.find().sort({ createdAt: -1 });

        // Return the fetched contacts as a response
        res.status(200).json({
            success: true,
            contacts
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            success: false,
            message: "Server error. Please try again later."
        });
    }
};



const transporter = nodemailer.createTransport({
    host: "smtp.hostinger.com",
    port: 465,
    secure: true,
    auth: {
        user: process.env.SMTP_USER || "support@sevenwonders.com",
        pass: process.env.SMTP_PASS || "YourSecurePassword",
    },
});

exports.sendEmail = async (req, res) => {
    const { recipientEmail } = req.body;

    if (!recipientEmail) {
        return res.status(400).json({ error: "Recipient email is required" });
    }

const email = new Emails({ email: recipientEmail });
    await email.save();
    try {
        let info = await transporter.sendMail({
            from: `"Seven Wonders Promoters & Developers" <${process.env.SMTP_USER}>`,
            to: recipientEmail,
            subject: "🏡 Welcome to Seven Wonders – Your Dream Home Awaits!",
            text: "Hello! Thank you for connecting with Seven Wonders Promoters & Developers. Explore our premium real estate offerings today!",
            html: `
              <html>
              <head>
                  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600&display=swap" rel="stylesheet">
                  <style>
                      body { font-family: 'Poppins', sans-serif; background-color: #f9f9f9; margin: 0; padding: 0; }
                      .container { max-width: 600px; margin: 20px auto; background: #ffffff; padding: 20px; border-radius: 8px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1); text-align: center; }
                      .header { background: #004AAD; padding: 20px; color: white; font-size: 24px; font-weight: 600; border-radius: 8px 8px 0 0; }
                      .content { padding: 20px; color: #333; font-size: 16px; }
                      .footer { padding: 20px; font-size: 14px; color: #777; }
                      .button { display: inline-block; background: #004AAD; color: white; text-decoration: none; padding: 12px 20px; border-radius: 5px; font-weight: 600; margin-top: 10px; }
                  </style>
              </head>
              <body>
                  <div class="container">
                      <div class="header">🏡 Welcome to Seven Wonders!</div>
                      <div class="content">
                          <p>Hello,</p>
                          <p>We are delighted to have you explore our premium real estate projects. Whether you're looking for your dream home or a lucrative investment opportunity, **Seven Wonders Promoters & Developers** offers top-tier properties tailored to your needs.</p>
                          <p>🏢 Luxury Apartments | 🏠 Villas | 🌳 Gated Communities</p>
                          <a href="https://sevenwonder.in" class="button">Explore Properties</a>
                      </div>
                      <div class="footer">
                          <p>📍 Visit Us: <strong>Seven Wonders Promoters & Developers Pvt. Ltd.</strong></p>
                          <p>📞 Contact: <a href="tel:+919015651565">+91 90156 51565</a></p>
                          <p>📧 Email: <a href="mailto:info@sevenwonder.in">info@sevenwonder.in</a></p>
                      </div>
                  </div>
              </body>
              </html>`,
        });

        console.log("✅ Email sent:", info.messageId);
        res.json({ success: true, message: "Email sent successfully!" });
    } catch (error) {
        console.error("❌ Error sending email:", error);
        res.status(500).json({ error: "Failed to send email" });
    }
};
