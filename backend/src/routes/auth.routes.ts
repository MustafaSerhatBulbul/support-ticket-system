import { Router } from 'express';
import { SignupSchema, LoginSchema } from '../models/user.model';
import { validateBody } from '../middleware/validation.middleware';
import { createUser, loginUser } from '../services/user.service';

const router = Router();

router.post('/signup', validateBody(SignupSchema), async (req, res) => {
  try {
    const result = await createUser(req.body);
    res.status(201).json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'An error occurred';
    res.status(400).json({ error: message });
  }
});

router.post('/login', validateBody(LoginSchema), async (req, res) => {
  try {
    const result = await loginUser(req.body);
    res.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'An error occurred';
    res.status(401).json({ error: message });
  }
});

export default router;

