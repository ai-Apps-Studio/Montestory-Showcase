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
           // Add `cache: 'no-cache'` to prevent the browser from returning a 304 Not Modified
          // response, which has no body and causes `response.json()` to fail.
          const response = await fetch('/api/helloSparky', { cache: 'no-cache' });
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
      setMessage('Could not connect to the backend. Please ensure you have run `nix-shell` in the terminal before starting the server.');
    };

    fetchWithRetry();
  }, []); // The empty array ensures this effect runs only once

  // A generic handler for making API calls to our functions
  const createApiCallHandler = (
    endpoint: string,
    setStatus: React.Dispatch<React.SetStateAction<string>>,
    initialMessage: string,
    operationName: string
  ) => {
    return async () => {
      setStatus(initialMessage);
      try {
        const response = await fetch(endpoint, { method: 'POST', cache: 'no-cache' });
        if (!response.ok) {
          // If the response is not OK, we try to get a meaningful error message.
          // It might be a JSON error from our function, or it might be plain text/HTML
          // if the function wasn't found and the hosting rewrite rule kicked in.
          let errorText;
          try {
            const errorJson = await response.json();
            errorText = errorJson.error?.message || errorJson.message || JSON.stringify(errorJson);
          } catch (e) {
            // The response was not JSON, so we read it as plain text.
            errorText = await response.text();
          }
          // Truncate long HTML error pages for better display.
          const truncatedError = errorText.length > 150 ? errorText.substring(0, 150) + '...' : errorText;
          throw new Error(`Server error (status ${response.status}): ${truncatedError}`);
        }
        const result = await response.json();
        setStatus(`Success: ${result.message || 'Operation completed.'}`);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
        console.error(`${operationName} failed:`, errorMessage);
        setStatus(`Error: ${errorMessage}`);
      }
    };
  };


  const handleManualSeed = createApiCallHandler(
    '/api/generate_initial_training_data',
    setSeedStatus,
    'Seeding database...',
    'Database Seed'
  );

  const handleManualExport = createApiCallHandler(
    '/api/runExportNow',
    setExportStatus,
    'Exporting...',
    'Training Data Export'
  );

  return (
    <div className="App">
      <header className="App-header">
        <h1>Welcome to Sparky Studio!</h1>
        <p><strong>Message from Backend:</strong> {message}</p>        
        <div className="DevTools">
          <h2>Developer Tools</h2>
          <div className="DevTools-actions">
            <button onClick={handleManualSeed}>
              Seed Golden Examples
            </button>
            <button onClick={handleManualExport}>
              Run Training Data Export Now
            </button>
          </div>
          <div className="DevTools-status">
            {seedStatus && <p><b>Seed Status:</b> {seedStatus}</p>}
            {exportStatus && <p><b>Export Status:</b> {exportStatus}</p>}
          </div>
        </div>
      </header>
    </div>
  )
}

export default App
