const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.MY_GMAIL,
    pass: process.env.MY_PASS,
  },
});

const sendMail = async (email, otp) => {
  try {
    await transporter.sendMail({
      from: process.env.MY_GMAIL,
      to: email,
      subject: "Agriconnect: Your OTP Code (Valid for 5 minutes)",
      text: `Your OTP is ${otp}. It is valid for 5 minutes. Do not share this code with anyone.`,
    });
  } catch (error) {
    console.log("Mail Error:", error);
    throw error;
  }
};

module.exports = sendMail;