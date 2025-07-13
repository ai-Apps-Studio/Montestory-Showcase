const functions = require('firebase-functions');
const axios = require('axios');
const cors = require('cors')({ origin: true });

exports.vertexAiProxy = functions.https.onRequest((req, res) => {
  cors(req, res, async () => {
    if (req.method !== 'POST') {
      return res.status(405).send('Method Not Allowed');
    }

    try {
      const { url, method = 'POST', headers = {}, data = {} } = req.body;
      if (!url) {
        return res.status(400).json({ error: 'Missing Vertex AI endpoint URL.' });
      }

      const vertexAiApiKey = functions.config().vertexai.api_key;

      if (!vertexAiApiKey) {
        console.error("Vertex AI API key not configured.");
        return res.status(500).json({ error: 'Vertex AI API key not configured.' });
      }

      const response = await axios({
        url,
        method,
        headers: {
          ...headers,
          'Authorization': `Bearer ${vertexAiApiKey}`,
        },
        data,
      });

      res.json(response.data);
    } catch (error) {
      console.error("Error proxying to Vertex AI:", error);
      res.status(error.response?.status || 500).json({
        error: error.message,
        details: error.response?.data || null,
      });
    }
  });
});