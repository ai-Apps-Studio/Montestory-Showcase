import { useState, useEffect } from 'react';
import './App.css'

function App() {
  const [message, setMessage] = useState('Connecting to the backend...');
  const [seedStatus, setSeedStatus] = useState('');
  const [exportStatus, setExportStatus] = useState(''); // State for export status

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

  const handleManualSeed = async () => {
    setSeedStatus('Seeding database...');
    try {
      const response = await fetch('/api/generate_initial_training_data', { method: 'POST' });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Seeding failed due to a server error.');
      }
      setSeedStatus(`Success: ${result.message}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      console.error('Manual seed failed:', errorMessage);
      setSeedStatus(`Error: ${errorMessage}`);
    }
  };

  const handleManualExport = async () => {
    setExportStatus('Exporting...');
    try {
      // Use a POST request for actions that change state on the server.
      const response = await fetch('/api/runExportNow', { method: 'POST' });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Export failed due to a server error.');
      }
      setExportStatus(`Success: ${result.message}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      console.error('Manual export failed:', errorMessage);
      setExportStatus(`Error: ${errorMessage}`);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Welcome to Sparky Studio!</h1>
        <p><strong>Message from Backend:</strong> {message}</p>
        <div style={{ marginTop: '30px', border: '1px solid #ccc', padding: '15px', borderRadius: '8px', backgroundColor: '#282c34' }}>
          <h2>Developer Tools</h2>
          <button onClick={handleManualSeed} style={{ padding: '10px 20px', cursor: 'pointer', marginRight: '10px' }}>
            Seed Golden Examples
          </button>
          <button onClick={handleManualExport} style={{ padding: '10px 20px', cursor: 'pointer' }}>
            Run Training Data Export Now
          </button>
          {seedStatus && <p style={{ fontSize: '14px', marginTop: '10px' }}>{seedStatus}</p>}
          {exportStatus && <p style={{ fontSize: '14px', marginTop: '10px' }}>Status: {exportStatus}</p>}
        </div>
      </header>
    </div>
  )
}

export default App
