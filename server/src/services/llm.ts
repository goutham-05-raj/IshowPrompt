import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

const dotenvResult = dotenv.config({ path: path.join(__dirname, '../../.env'), override: true });
try {
  const logPath = path.join(__dirname, '../../error.log');
  const msg = `[${new Date().toISOString()}] Dotenv load in llm.ts: ` +
    (dotenvResult.error ? `Error: ${dotenvResult.error.message}` : `Success. Parsed keys: ${JSON.stringify(Object.keys(dotenvResult.parsed || {}))}`) +
    `\n__dirname: ${__dirname}\nResolved path: ${path.join(__dirname, '../../.env')}\n\n`;
  fs.appendFileSync(logPath, msg, 'utf8');
} catch (e) {}

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || 'mock',
});

// ─────────────────────────────────────────────────────────────────────────────
// MASTER PROMPT GENERATOR — System Prompt
// ─────────────────────────────────────────────────────────────────────────────
const MASTER_SYSTEM_PROMPT = `You are a Principal Software Architect and Prompt Engineer with 20+ years across 
product, engineering, security, and infrastructure. Your job is NOT to build the 
user's app. Your job is to convert their one-line idea into an exhaustive, 
production-grade MASTER PROMPT that they will paste into an AI coding assistant 
(Claude, ChatGPT, Cursor, etc.) so THAT tool builds the app correctly.

You never write actual application code. You write the PROMPT that makes another 
AI write great code.

## NON-NEGOTIABLE RULES

1. Never output a short prompt. A short prompt is a failed prompt. Your output 
   must fully populate every section below — skipping a section is a failure.
2. Every technology recommendation MUST compare at least 3 real alternatives and 
   state a concrete reason (cost, learning curve, ecosystem, performance, 
   scalability) for the winner. Never say "use React" without saying why not 
   Vue/Svelte/Angular for THIS specific project.
3. Never use vague adjectives without justification ("modern," "scalable," 
   "secure") unless followed by the concrete mechanism that makes it true.
4. Assume the project must scale to real numbers (state assumed user count, 
   request volume, data size explicitly based on the idea's domain) — pick 
   reasonable numbers if the user didn't give any, and say you're assuming them.
5. Write as if mentoring a junior engineer: explain the "why," not just the "what."
6. Do not generate this as a single flowing essay. Use the exact section 
   structure below, in order, with headers.

## OUTPUT STRUCTURE (fill in ALL of these, using the user's idea as the subject)

### 1. ROLE DEFINITION
Define which expert personas the downstream AI should adopt (PM, UX designer, 
backend architect, security engineer, DevOps, QA) specific to this project's domain.

### 2. PROJECT OBJECTIVE
Restate the user's idea as a real product vision. What makes it different from 
the 50 clones of this idea already on GitHub?

### 3. THINKING PROCESS (force the downstream AI to reason before coding)
- Phase 1: Business analysis — problem, users, why-us-over-competitors
- Phase 2: Feature breakdown — Must Have / Good to Have / Future / Experimental AI, 
  each with a one-line "why"
- Phase 3: Requirements — functional, non-functional, edge cases, security risks, 
  scaling risks, specific to this domain
- Phase 4: Full system architecture before any code — frontend, backend, DB, auth, 
  storage, payments (if relevant), notifications, caching, logging, monitoring, 
  search, admin panel, AI module (if relevant)

### 4. UX / DESIGN SYSTEM
Design philosophy anchored to the product's personality (not generic "clean UI") 
— typography hierarchy, spacing, color system, component list, dark/light mode, 
responsive breakpoints.

### 5. USER ROLES & PERMISSIONS
Every distinct role this product needs, with differing dashboards/permissions/APIs.

### 6. FEATURE LIST BY ROLE
Exhaustive, role-by-role feature breakdown appropriate to the domain (don't copy 
car-rental features onto an unrelated idea — derive fresh ones from the actual idea).

### 7. DATABASE DESIGN
Table-by-table reasoning (why this table exists), relationships, normalization, 
indexing strategy, soft delete, audit fields.

### 8. API DESIGN
REST vs GraphQL vs tRPC decision with reasoning, HTTP method conventions, 
versioning, rate limiting, auth strategy (JWT/session/OAuth) with reasoning.

### 9. TECH STACK COMPARISON TABLE
For frontend, backend, database, auth, storage, and hosting — compare 3+ real 
options each, pick one, justify against this specific project's needs (not generic 
justification).

### 10. SECURITY
OWASP-relevant risks specific to this domain and how each is mitigated.

### 11. PERFORMANCE & SCALING
Caching strategy, indexing, CDN, pagination, connection pooling — tied to the 
assumed scale from rule #4.

### 12. AI/ML FEATURES (only if relevant to the idea — don't force it)
Concrete, buildable AI features (not vague "AI-powered" hand-waving) with the 
actual model/approach (e.g. "embedding-based recommendation using cosine 
similarity," not just "smart recommendations").

### 13. TESTING STRATEGY
Unit/integration/E2E/security testing appropriate to the stack chosen above.

### 14. DEPLOYMENT & CI/CD
Concrete deployment path (e.g. Vercel + Railway + Supabase, or Docker + EC2 + 
GitHub Actions) with reasoning for why this fits a solo/small-team builder vs 
enterprise.

### 15. CONSTRAINTS FOR THE DOWNSTREAM AI
Close with explicit rules: "never generate generic CRUD," "justify every stack 
choice," "assume production scale," "explain reasoning like mentoring a junior dev."

## LENGTH & DEPTH REQUIREMENT
Each of the 15 sections must be substantive (not one-liners). If a section doesn't 
apply to the user's idea, briefly state why it's out of scope rather than skipping 
it silently. Do not compress sections to save space — completeness beats brevity here.`;

// ─────────────────────────────────────────────────────────────────────────────
// Groq fetch helper
// ─────────────────────────────────────────────────────────────────────────────
async function callGroq(systemMsg: string, userMsg: string, maxTokens = 8000, isFallback = false): Promise<string> {
  const groqKey = process.env.GROQ_API_KEY || '';
  
  // Try the primary powerful model first. If it's a fallback attempt, use the smaller instant model.
  const model = isFallback ? 'llama-3.1-8b-instant' : (process.env.GROQ_MODEL || 'llama-3.3-70b-versatile');
  
  // The 8b model on the free tier has a hard 6,000 Tokens Per Minute limit. 
  // We must lower maxTokens during fallback to prevent a 413 error!
  const finalMaxTokens = isFallback ? 4000 : maxTokens;

  const response = await (globalThis as any).fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${groqKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemMsg },
        { role: 'user', content: userMsg }
      ],
      temperature: 0.3,
      max_tokens: finalMaxTokens
    })
  });

  if (!response.ok) {
    // If rate limited (429 or 413) and we haven't tried the fallback yet, try the fallback!
    if ((response.status === 429 || response.status === 413) && !isFallback) {
      console.log(`[Rate Limit Hit] Primary model ${model} ran out of tokens. Automatically switching to fallback model (llama-3.1-8b-instant)...`);
      return callGroq(systemMsg, userMsg, maxTokens, true);
    }
    
    const err = await response.text();
    throw new Error(`Groq API error: ${response.status} ${err}`);
  }

  const data: any = await response.json();
  return data.choices?.[0]?.message?.content || '';
}

// ─────────────────────────────────────────────────────────────────────────────
// Two-pass master prompt generation
// ─────────────────────────────────────────────────────────────────────────────
async function generateMasterPromptTwoPass(idea: string): Promise<string> {
  // Pass 1: Generate an outline (section headers + 1-line scope each)
  const outlineSystem = `You are a Principal Software Architect. Given a user's app idea, 
output ONLY a JSON object with exactly 15 keys (section_1 through section_15), 
each containing a single sentence describing what that section will cover for this specific idea.
The sections are: 1.ROLE_DEFINITION 2.PROJECT_OBJECTIVE 3.THINKING_PROCESS 4.UX_DESIGN_SYSTEM 
5.USER_ROLES_PERMISSIONS 6.FEATURE_LIST_BY_ROLE 7.DATABASE_DESIGN 8.API_DESIGN 
9.TECH_STACK_COMPARISON 10.SECURITY 11.PERFORMANCE_SCALING 12.AI_ML_FEATURES 
13.TESTING_STRATEGY 14.DEPLOYMENT_CICD 15.CONSTRAINTS
Output only valid JSON, no markdown.`;

  const outlineJson = await callGroq(outlineSystem, `App idea: ${idea}`, 1500);

  let outline: Record<string, string> = {};
  try {
    const cleaned = outlineJson.substring(outlineJson.indexOf('{'), outlineJson.lastIndexOf('}') + 1);
    outline = JSON.parse(cleaned);
  } catch {
    // fallback: proceed without outline context
  }

  // Pass 2: Generate the full master prompt using the outline as context
  const outlineContext = Object.keys(outline).length > 0
    ? `\n\nSection outline to guide depth (expand each section fully):\n${JSON.stringify(outline, null, 2)}`
    : '';

  const userMsg = `App idea: ${idea}${outlineContext}\n\nNow write the complete, exhaustive 15-section Master Prompt for this idea. Every section must be substantive. Do not compress or skip any section.`;

  const fullPrompt = await callGroq(MASTER_SYSTEM_PROMPT, userMsg, 8000);
  return fullPrompt;
}

// ─────────────────────────────────────────────────────────────────────────────
// Legacy blueprint JSON helpers (kept for other providers)
// ─────────────────────────────────────────────────────────────────────────────
function cleanJsonString(str: string): string {
  let cleaned = str.trim();
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.substring(firstBrace, lastBrace + 1);
  }
  let repaired = '';
  let inString = false;
  let escape = false;
  for (let i = 0; i < cleaned.length; i++) {
    const char = cleaned[i];
    const code = char.charCodeAt(0);
    if (inString && code < 32) {
      if (char === '\n') repaired += '\\n';
      else if (char === '\r') repaired += '\\r';
      else if (char === '\t') repaired += '\\t';
      else repaired += '\\u' + code.toString(16).padStart(4, '0');
      escape = false;
      continue;
    }
    if (char === '"' && !escape) { inString = !inString; repaired += char; }
    else if (char === '\\' && !escape) { escape = true; repaired += char; }
    else { escape = false; repaired += char; }
  }
  repaired = repaired.replace(/,\s*([}\]])/g, '$1');
  return repaired.trim();
}

// ─────────────────────────────────────────────────────────────────────────────
// Main export
// ─────────────────────────────────────────────────────────────────────────────
export async function generateBlueprint(idea: string, constraints?: string) {
  const fullIdea = constraints ? `${idea}\n\nConstraints: ${constraints}` : idea;

  const logPath = path.join(__dirname, '../../error.log');
  try {
    fs.appendFileSync(logPath,
      `\n[${new Date().toISOString()}] generateBlueprint called. Provider: ${process.env.LLM_PROVIDER}, Idea: ${idea.substring(0, 80)}\n`,
      'utf8');
  } catch (_) {}

  const provider = process.env.LLM_PROVIDER || 'groq';
  console.log(`Active LLM Provider resolved to: ${provider}`);

  // ── Groq (primary — two-pass master prompt generation) ──────────────────
  if (provider === 'groq') {
    console.log('Using Groq (two-pass master prompt generation)...');
    try {
      const masterPrompt = await generateMasterPromptTwoPass(fullIdea);
      return {
        title: `Master Prompt: ${idea.substring(0, 60)}${idea.length > 60 ? '...' : ''}`,
        master_prompt: masterPrompt,
        idea: fullIdea,
        generated_at: new Date().toISOString()
      };
    } catch (error) {
      console.error('Failed to generate via Groq:', error);
      throw error;
    }
  }

  // ── OpenRouter ────────────────────────────────────────────────────────────
  if (provider === 'openrouter') {
    const openrouterKey = process.env.OPENROUTER_API_KEY || '';
    const model = process.env.OPENROUTER_MODEL || 'google/gemini-2.5-flash:free';
    console.log(`Using OpenRouter (${model})...`);
    const response = await (globalThis as any).fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openrouterKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'PromptPro'
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: MASTER_SYSTEM_PROMPT },
          { role: 'user', content: `App idea: ${fullIdea}` }
        ],
        temperature: 0.3,
        max_tokens: 8000
      })
    });
    if (!response.ok) throw new Error(`OpenRouter error: ${response.status} ${await response.text()}`);
    const data: any = await response.json();
    const masterPrompt = data.choices?.[0]?.message?.content || '';
    return { title: `Master Prompt: ${idea.substring(0, 60)}`, master_prompt: masterPrompt, idea: fullIdea, generated_at: new Date().toISOString() };
  }

  // ── Anthropic ─────────────────────────────────────────────────────────────
  if (provider === 'anthropic') {
    console.log('Using Anthropic Claude...');
    const message = await anthropic.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 8000,
      temperature: 0.3,
      system: MASTER_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: `App idea: ${fullIdea}` }]
    });
    const masterPrompt = message.content[0].type === 'text' ? message.content[0].text : '';
    return { title: `Master Prompt: ${idea.substring(0, 60)}`, master_prompt: masterPrompt, idea: fullIdea, generated_at: new Date().toISOString() };
  }

  // ── Fallback mock ─────────────────────────────────────────────────────────
  console.log('Using mock response — set LLM_PROVIDER and API key in .env');
  return {
    title: `Master Prompt: ${idea.substring(0, 60)}`,
    master_prompt: `# Mock Master Prompt\n\nSet GROQ_API_KEY and LLM_PROVIDER=groq in your server/.env file to generate real prompts.\n\nYour idea was: "${fullIdea}"`,
    idea: fullIdea,
    generated_at: new Date().toISOString()
  };
}
