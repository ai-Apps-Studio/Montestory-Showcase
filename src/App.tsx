import { useState, useEffect } from 'react';
import './App.css'

function App() {
  const [message, setMessage] = useState('Connecting to the backend...');

  useEffect(() => {
    const fetchWithRetry = async (retries = 5, delay = 1000) => {
      for (let i = 0; i < retries; i++) {
        try {
          const response = await fetch('/api/helloSparky');
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          // If we get a successful response, parse it and update state
          const data = await response.json();
          setMessage(data.message);
          return; // Exit the function successfully
        } catch (error) {
          console.log(`Attempt ${i + 1} failed. Retrying in ${delay / 1000}s...`);
          // Wait for the specified delay before the next attempt
          await new Promise(res => setTimeout(res, delay));
          // Increase delay for the next retry (exponential backoff)
          delay *= 2;
        }
      }
      // If all retries fail, set the final error message
      console.error("Error calling helloSparky function after multiple retries.");
      setMessage('Error fetching message from server. Please try refreshing.');
    };

    fetchWithRetry();
  }, []); // The empty array ensures this effect runs only once

  return (
    <div className="App">
      <header className="App-header">
        <h1>Welcome to Sparky Studio!</h1>
        <p><strong>Message from Backend:</strong> {message}</p>
      </header>
    </div>
  )
}

export default App
