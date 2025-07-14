import { useState, useEffect } from 'react';
import './App.css'

function App() {
  const [message, setMessage] = useState('Loading message from server...');

  useEffect(() => {
  // Use the standard fetch API to call the proxied endpoint.
    // Vite will automatically forward this request to the Functions emulator based on vite.config.ts.
    fetch('/api/helloSparky')
      .then(res => {
        if (!res.ok) {
          // Throw an error to be caught by the .catch block
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json(); // The backend now returns JSON
      })
      .then(data => {
        // Use the message from the JSON object
        setMessage(data.message);
      })
      .catch((error) => {
        console.error("Error calling helloSparky function:", error);
        setMessage('Error fetching message from server.');
      });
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
