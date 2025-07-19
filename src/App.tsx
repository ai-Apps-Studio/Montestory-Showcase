import { useState } from 'react';
import './App.css'

function App() {
  const [seedStatus, setSeedStatus] = useState('');
  const [exportStatus, setExportStatus] = useState(''); // State for export status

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
          const errorBody = await response.text();
          let errorMessage = `Server error (status ${response.status})`;
          try {
            // Try to parse the body as JSON to get a more specific error message.
            const errorJson = JSON.parse(errorBody);
            errorMessage = errorJson.error?.message || errorJson.message || errorMessage;
          } catch (e) {
            // It's not JSON, so append the raw text (truncated).
            errorMessage += `: ${errorBody.substring(0, 150)}...`;
          }
          throw new Error(errorMessage);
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
