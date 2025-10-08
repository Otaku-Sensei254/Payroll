import React, { useState } from "react";
import axios from "axios";

function App() {
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("Processing...");

    try {
      const response = await axios.post("http://localhost:3000/stkpush", {
        phone,
        amount,
      });

      if (response.data.ResponseCode === "0") {
        setMessage("STK Push sent! Check your phone.");
      } else {
        setMessage("Error: " + response.data.errorMessage);
      }
    } catch (error) {
      setMessage("Payment failed. Try again.");
      console.error(error);
    }
  };

  return (
    <div style={{ textAlign: "center", padding: "50px" }}>
      <h2>M-Pesa STK Push</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Enter Phone Number (2547xxxxxxxx)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />
        <br />
        <input
          type="number"
          placeholder="Enter Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        <br />
        <button type="submit">Pay Now</button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
}

export default App;
