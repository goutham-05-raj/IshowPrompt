import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { generateBlueprint } from '../services/llm';
import fs from 'fs';
import path from 'path';

const router = Router();
const prisma = new PrismaClient();

function logError(context: string, error: any) {
  try {
    const logPath = path.join(__dirname, '../../error.log');
    const logMsg = `[${new Date().toISOString()}] CONTEXT: ${context}\n` +
      `ERROR: ${error instanceof Error ? error.message : String(error)}\n` +
      `STACK: ${error instanceof Error ? error.stack : 'N/A'}\n` +
      `----------------------------------------\n`;
    fs.appendFileSync(logPath, logMsg, 'utf8');
  } catch (e) {
    console.error('Failed to write to error.log:', e);
  }
}

// POST /api/generate-blueprint
router.post('/generate', async (req, res) => {
  try {
    const { idea, constraints } = req.body;
    if (!idea) {
      return res.status(400).json({ error: 'idea is required' });
    }

    const result = await generateBlueprint(idea, constraints);

    // Save to database
    const blueprint = await prisma.blueprint.create({
      data: {
        rawIdea: idea,
        title: result.title || 'Untitled',
        generatedJson: JSON.stringify(result),
      }
    });

    res.json({ ...result, id: blueprint.id });
  } catch (error: any) {
    console.error('Error generating blueprint:', error);
    logError('POST /generate', error);
    res.status(500).json({
      error: 'Failed to generate blueprint',
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

router.get('/', async (req, res) => {
  try {
    const blueprints = await prisma.blueprint.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(blueprints.map((bp: any) => ({...bp, generatedJson: JSON.parse(bp.generatedJson)})));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch blueprints' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const blueprint = await prisma.blueprint.findUnique({
      where: { id: req.params.id }
    });
    if (!blueprint) {
      return res.status(404).json({ error: 'Blueprint not found' });
    }
    res.json({...blueprint, generatedJson: JSON.parse(blueprint.generatedJson)});
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch blueprint' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.blueprint.delete({
      where: { id: req.params.id }
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete blueprint' });
  }
});

export default router;
