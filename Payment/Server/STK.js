const express = require("express");
const axios = require("axios");
const cors = require("cors");
const bodyParser = require("body-parser");
const moment = require("moment");
const base64 = require("base-64");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Load environment variables from .env
const consumerKey = process.env.CONSUMER_KEY;
const consumerSecret = process.env.CONSUMER_SECRET;
const businessShortCode = "542542"; // Your Paybill number
const passkey = process.env.PASSKEY;
const callbackURL = process.env.CALLBACK_URL;
const accountNumber = "03005682126150"; // Bank account number

// Function to get OAuth Token
const getOAuthToken = async () => {
  const auth = "Basic " + base64.encode(`${consumerKey}:${consumerSecret}`);
  try {
    const { data } = await axios.get(
      "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
      { headers: { Authorization: auth } }
    );
    return data.access_token;
  } catch (error) {
    console.error("Error fetching OAuth Token:", error.response.data);
    return null;
  }
};

// STK Push Route (BusinessPayBill to Bank)
app.post("/stkpush", async (req, res) => {
  const { phone, amount } = req.body;
  const timestamp = moment().format("YYYYMMDDHHmmss");
  const password = base64.encode(`${businessShortCode}${passkey}${timestamp}`);

  try {
    const token = await getOAuthToken();
    if (!token) return res.status(500).json({ error: "Failed to get token" });

    const { data } = await axios.post(
      "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
      {
        BusinessShortCode: businessShortCode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "BusinessPayBill",
        Amount: amount,
        PartyA: phone,
        PartyB: businessShortCode,
        PhoneNumber: phone,
        CallBackURL: callbackURL,
        AccountReference: accountNumber, // Bank Account Number
        TransactionDesc: "Bank Deposit",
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

// Start Server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
