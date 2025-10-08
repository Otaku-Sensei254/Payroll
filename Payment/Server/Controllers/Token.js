const axios = require('axios');
const { Buffer } = require('buffer');

// Function to generate the access token
const createToken = async (req, res, next) => {
    try {
        const consumerKey = "jrAUCDyrcUCrnadhvtP8WGWM2vGo59gmi64WSs1PP6cIQCto";  // Replace with actual key
        const consumerSecret = "4XAvBRIYvBrqAlETp2UhugucpIkyVdyH7xaqv8E2YRtrl8pxn8sdReng47oTToLu";  // Replace with actual secret
        const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64');

        // Make the API request to get the token
        const response = await axios({
            method: "GET",
            url: "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
            headers: {
                Authorization: `Basic ${auth}`,
                "Content-Type": "application/json",
            },
        });

        // Extract access token from the response
        const accessToken = response.data.access_token;

        // Pass the token to the next middleware (STK Push)
        req.accessToken = accessToken;
        console.log("Access Token:", accessToken);
        next();  // Proceed to the next middleware (STK Push)
        
    } catch (error) {
        console.error("Error:", error.response?.data || error.message);
        res.status(400).json({
            error: error.response?.data || "An error occurred while generating the token",
        });
    }
};

// Function to initiate the STK Push request
const stkPush = async (req, res) => {
    const shortCode = 174379;
    const phone = req.body.phone.substring(1);  // Corrected method name, make sure it's valid
    const amount = req.body.amount;
    const passkey = "bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919";  // Replace with actual passkey
    const url = "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest";

    const date = new Date();
    const timeStamp =
        date.getFullYear() +
        ("0" + (date.getMonth() + 1)).slice(-2) +
        ("0" + date.getDate()).slice(-2) +
        ("0" + date.getHours()).slice(-2) +
        ("0" + date.getMinutes()).slice(-2) +
        ("0" + date.getSeconds()).slice(-2);

    const password = Buffer.from(shortCode + passkey + timeStamp).toString("base64");

    const data = {
        BusinessShortCode: shortCode,
        Password: password,
        Timestamp: timeStamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: amount,
        PartyA: `254${phone}`,  // Assuming phone is in Kenyan format, e.g., 0712345678
        PartyB: "174379",        // Business Shortcode
        PhoneNumber: `254${phone}`,
        CallBackURL: "https://mydomain.com/pat", // Ensure this callback URL is correct
        AccountReference: "Test",
        TransactionDesc: "Test stk push",
    };

    try {
        // Send the STK push request
        await axios.post(
            url,
            data,
            {
                headers: {
                    Authorization: `Bearer ${req.accessToken}`,
                    "Content-Type": "application/json",
                },
            }
        );

        res.status(200).json({ message: "STK Push initiated successfully!" });
    } catch (error) {
        console.error("Error initiating STK Push:", error.response?.data || error.message);
        res.status(400).json({
            error: error.response?.data || "An error occurred while initiating the STK push",
        });
    }
};

module.exports = { createToken, stkPush };
