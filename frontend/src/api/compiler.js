import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

export async function compileCode(sourceCode, stepByStep = false) {
  const response = await api.post('/compile', {
    source_code: sourceCode,
    step_by_step: stepByStep,
  });
  return response.data;
}

export async function runLexer(sourceCode) {
  const response = await api.post('/lexer', { source_code: sourceCode });
  return response.data;
}

export async function runParser(sourceCode) {
  const response = await api.post('/parser', { source_code: sourceCode });
  return response.data;
}

export async function runSemantic(sourceCode) {
  const response = await api.post('/semantic', { source_code: sourceCode });
  return response.data;
}

export async function runICG(sourceCode) {
  const response = await api.post('/icg', { source_code: sourceCode });
  return response.data;
}

export async function fetchSamples() {
  const response = await api.get('/samples');
  return response.data;
}
