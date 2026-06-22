const { titleize } = require('../utils/fieldUtils');

const COUNT_KEYWORDS = ['count', 'headcount', 'number of', 'employees', 'people'];
const AVERAGE_KEYWORDS = ['average', 'avg', 'mean'];
const SUM_KEYWORDS = ['sum', 'total'];
const BAR_KEYWORDS = ['bar chart', 'bar'];
const PIE_KEYWORDS = ['pie chart', 'pie'];

const FIELD_SYNONYMS = {
  department: ['department', 'dept', 'team'],
  location: ['location', 'region', 'city'],
  businessUnit: ['business unit', 'bu', 'unit'],
  salary: ['salary', 'pay'],
  compensation: ['compensation', 'total comp', 'tc'],
  headcount: ['headcount', 'count'],
};

function detectAggregation(text) {
  if (AVERAGE_KEYWORDS.some((keyword) => text.includes(keyword))) {
    return 'Average';
  }

  if (SUM_KEYWORDS.some((keyword) => text.includes(keyword))) {
    return 'Sum';
  }

  if (COUNT_KEYWORDS.some((keyword) => text.includes(keyword))) {
    return 'Count';
  }

  return 'Count';
}

function detectChartType(text) {
  if (PIE_KEYWORDS.some((keyword) => text.includes(keyword))) {
    return 'Pie';
  }

  if (BAR_KEYWORDS.some((keyword) => text.includes(keyword))) {
    return 'Bar';
  }

  return 'Auto';
}

function pickGroupByField(text, fields) {
  const searchableFields = fields.map((field) => field.name);

  for (const [fieldName, keywords] of Object.entries(FIELD_SYNONYMS)) {
    if (keywords.some((keyword) => text.includes(keyword)) && searchableFields.includes(fieldName)) {
      return fieldName;
    }
  }

  const fallback = fields.find((field) => field.type === 'string');
  return fallback ? fallback.name : fields[0]?.name || '';
}

function pickNumericField(text, fields) {
  const numericFields = fields.filter((field) => field.type === 'number' || field.type === 'numeric');

  for (const [fieldName, keywords] of Object.entries(FIELD_SYNONYMS)) {
    if (keywords.some((keyword) => text.includes(keyword))) {
      const numericMatch = numericFields.find((field) => field.name === fieldName);
      if (numericMatch) {
        return numericMatch.name;
      }
    }
  }

  return numericFields[0]?.name || '';
}

function inferVisualizationFromText(text, fields) {
  const normalizedText = String(text || '').toLowerCase();
  const aggregation = detectAggregation(normalizedText);
  const chartType = detectChartType(normalizedText);
  const groupByField = pickGroupByField(normalizedText, fields);
  const numericField = aggregation === 'Count' ? '' : pickNumericField(normalizedText, fields);

  return {
    groupByField,
    aggregation,
    numericField,
    chartType,
    suggestedTitle: `${titleize(aggregation)} by ${titleize(groupByField || 'field')}`,
  };
}

module.exports = {
  inferVisualizationFromText,
};

async function inferVisualizationFromPrompt(prompt, fields = []) {
  // Try to use OpenAI if API key is present, otherwise fallback to local heuristic
  // const apiKey = process.env.OPENAI_API_KEY;
  const apiKey = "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";
  const fallback = inferVisualizationFromText(prompt, fields);

  if (!apiKey) {
    return { ...fallback, source: 'heuristic' };
  }

  let OpenAI;
  try {
    // lazy require so the module is optional for devs without the package
    OpenAI = require('openai');
  } catch (err) {
    return { ...fallback, source: 'heuristic', error: 'openai package not installed' };
  }

  const client = new OpenAI({ apiKey });

  const systemPrompt = `You are a helpful assistant that extracts visualization intent from a user prompt.
Return a JSON object with keys: groupByField, aggregation, numericField, chartType. Values should be strings or empty string if not applicable.`;

  const userMessage = `User prompt: "${String(prompt).replace(/"/g, '\\"')}"\nAvailable fields: ${fields.map(f => f.name).join(', ')}`;

  try {
    const resp = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      temperature: 0.2,
      max_tokens: 300,
    });

    const text = resp?.choices?.[0]?.message?.content || '';

    // extract JSON from the assistant reply
    const jsonMatch = text.match(/\{[\s\S]*\}/m);
    let parsed = null;
    if (jsonMatch) {
      try {
        parsed = JSON.parse(jsonMatch[0]);
      } catch (e) {
        // ignore parse error
      }
    }

    if (!parsed) {
      return { ...fallback, source: 'llm', raw: text };
    }

    // Merge missing fields from heuristic
    const result = {
      groupByField: parsed.groupByField || fallback.groupByField,
      aggregation: parsed.aggregation || fallback.aggregation,
      numericField: parsed.numericField || fallback.numericField,
      chartType: parsed.chartType || fallback.chartType,
      suggestedTitle: parsed.suggestedTitle || fallback.suggestedTitle,
      source: 'llm',
    };

    return result;
  } catch (err) {
    return { ...fallback, source: 'heuristic', error: String(err) };
  }
}

module.exports.inferVisualizationFromPrompt = inferVisualizationFromPrompt;