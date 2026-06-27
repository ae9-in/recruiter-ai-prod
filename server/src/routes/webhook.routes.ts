import { Router, Request, Response } from 'express';

const router = Router();

// Hook for external integrations
router.post('/receiver', (req: Request, res: Response) => {
  console.log('🔌 Webhook payload received:', req.body);
  return res.status(200).json({ success: true, message: 'Webhook event processed' });
});

export default router;
