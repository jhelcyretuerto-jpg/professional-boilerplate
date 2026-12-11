import { Router, Request, Response, NextFunction } from 'express';
import { TaskController } from '../controllers/taskController';
import { authMiddleware } from '../middleware/auth';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

// Only allow users to access their own tasks
function ownTasksOnly(req: Request, res: Response, next: NextFunction): void {
  const loggedInId = req.user?.userId;
  const urlId = parseInt(String(req.params.userId), 10);

  if (!loggedInId || (req.user?.role !== 'admin' && loggedInId !== urlId)) {
    res.status(403).json({
      success: false,
      error: { code: 'FORBIDDEN', message: 'You can only access your own tasks' },
    });
    return;
  }
  next();
}

router.get('/tasks', authMiddleware, asyncHandler(TaskController.getTasks));
router.post('/tasks', authMiddleware, asyncHandler(TaskController.createTask));
router.get('/users/:userId/tasks', authMiddleware, ownTasksOnly, asyncHandler(TaskController.getUserTasks));
router.post('/users/:userId/tasks', authMiddleware, ownTasksOnly, asyncHandler(TaskController.createTask));
router.put('/users/:userId/tasks/:id', authMiddleware, ownTasksOnly, asyncHandler(TaskController.updateTask));
router.delete('/users/:userId/tasks/:id', authMiddleware, ownTasksOnly, asyncHandler(TaskController.deleteTask));

export default router;