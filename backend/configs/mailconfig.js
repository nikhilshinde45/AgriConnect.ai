const sgMail = require("@sendgrid/mail");
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendMail = async (email, otp) => {
  try {
    const msg = {
      from: process.env.MY_GMAIL, // Ensure this email is verified in SendGrid!
      to: email,
      subject: "Agriconnect: Your OTP Code (Valid for 5 minutes)",
      text: `Your OTP is ${otp}. It is valid for 5 minutes. Do not share this code with anyone.`,
    };
    await sgMail.send(msg);
  } catch (error) {
    console.log("Mail Error:", error);
    if (error.response) {
      console.error(error.response.body);
    }
    throw error;
  }
};

module.exports = sendMail;