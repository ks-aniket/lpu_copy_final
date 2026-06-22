const express = require('express');
const { deriveFields } = require('../utils/fieldUtils');
const { inferVisualizationFromText, inferVisualizationFromPrompt } = require('../services/nlp');

const router = express.Router();

router.post('/interpret', express.json(), async (request, response) => {
  const { text, records = [] } = request.body || {};
  const fields = deriveFields(records);

  try {
    const insight = await inferVisualizationFromPrompt(text, fields);
    return response.json({ insight });
  } catch (err) {
    // fallback to heuristic if LLM fails
    return response.json({ insight: inferVisualizationFromText(text, fields), error: String(err) });
  }
});

module.exports = router;