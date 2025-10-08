const axios = require("axios");
const express = require("express");
const router = express.Router();
const moment = require("moment");
const base64 = require("base-64");
const dotenv = require("dotenv");

dotenv.config(); // Load environment variables

// Your M-Pesa credentials
const consumerKey = process.env.CONSUMER_KEY;
const consumerSecret = process.env.CONSUMER_SECRET;
const businessShortCode = "542542"; // Your PayBill number
const passkey = process.env.PASSKEY;
const callbackURL = "https://130a-105-161-142-162.ngrok-free.app/callback"; //your Ngrok URL

// Generate OAuth Token
const getOAuthToken = async () => {
  const auth = "Basic " + base64.encode(consumerKey + ":" + consumerSecret);
  try {
    const { data } = await axios.get(
      "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
      {
        headers: { Authorization: auth },
      }
    );
    return data.access_token;
  } catch (error) {
    console.error("Error fetching OAuth Token:", error.response.data);
  }
};

// Handle STK Push Request
router.post("/stkpush", async (req, res) => {
  const { phone, amount } = req.body; // Get phone number and amount from frontend
  const timestamp = moment().format("YYYYMMDDHHmmss");
  const password = base64.encode(businessShortCode + passkey + timestamp);

  try {
    const token = await getOAuthToken();
    const { data } = await axios.post(
      "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
      {
        BusinessShortCode: businessShortCode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: amount,
        PartyA: phone,
        PartyB: businessShortCode,
        PhoneNumber: phone,
        CallBackURL: callbackURL,
        AccountReference: "DHuhuPay",
        TransactionDesc: "Payment for services",
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    res.status(200).json(data);
  } catch (error) {
    console.error("STK Push Error:", error.response.data);
    res.status(400).json(error.response.data);
  }
});

module.exports = router;
