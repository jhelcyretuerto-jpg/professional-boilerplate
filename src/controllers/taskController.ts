import { Request, Response } from 'express';
import { TaskService } from '../services/taskService';
import { UnauthorizedError, ValidationError } from '../utils/error';

const VALID_STATUSES = ['pending', 'in-progress', 'completed'] as const;
const VALID_PRIORITIES = ['low', 'medium', 'high'] as const;

function parseId(value: string | string[] | undefined, label: string): number {
    if (typeof value !== 'string') {
        throw new ValidationError(`${label} must be a positive number`);
    }

    const id = Number(value);
    if (!Number.isInteger(id) || id < 1) {
        throw new ValidationError(`${label} must be a positive number`);
    }
    return id;
}

function toApiTask<T extends { status: string }>(task: T): T {
    return {
        ...task,
        status: task.status === 'in progress' ? 'in-progress' : task.status,
    };
}

export class TaskController {
    static async getTasks(req: Request, res: Response): Promise<void> {
        if (!req.user) {
            throw new UnauthorizedError();
        }

        const tasks = req.user.role === 'admin'
            ? await TaskService.findAll()
            : await TaskService.findByUser(req.user.userId);

        res.json({
            success: true,
            count: tasks.length,
            data: tasks.map(toApiTask),
        });
    }

    static async getUserTasks(req: Request, res: Response): Promise<void> {
        const userId = parseId(req.params.userId, 'User ID');
        const tasks = await TaskService.findByUser(userId);

        res.json({
            success: true,
            count: tasks.length,
            data: tasks.map(toApiTask),
        });
    }

    static async createTask(req: Request, res: Response): Promise<void> {
        const input = req.body ?? {};
        const requestedUserId = req.params.userId ?? input.userId;
        const userId = requestedUserId === undefined
            ? req.user?.userId
            : Number(requestedUserId);

        if (req.params.userId === undefined && req.user?.role !== 'admin' && input.userId !== undefined) {
            if (Number(input.userId) !== req.user?.userId) {
                throw new ValidationError('You can only create tasks for your own account');
            }
        }

        if (!userId || !Number.isInteger(userId) || userId < 1) {
            throw new ValidationError('User ID must be a positive number');
        }

        if (input.status !== undefined && !VALID_STATUSES.includes(input.status)) {
            throw new ValidationError(`Status must be one of: ${VALID_STATUSES.join(', ')}`);
        }
        if (input.priority !== undefined && !VALID_PRIORITIES.includes(input.priority)) {
            throw new ValidationError(`Priority must be one of: ${VALID_PRIORITIES.join(', ')}`);
        }

        const task = await TaskService.create(userId, input);
        res.status(201).json({
            success: true,
            message: 'Task created successfully',
            data: toApiTask(task),
        });
    }

    static async updateTask(req: Request, res: Response): Promise<void> {
        const userId = parseId(req.params.userId, 'User ID');
        const taskId = parseId(req.params.id, 'Task ID');
        const input = req.body ?? {};

        if (input.status !== undefined && !VALID_STATUSES.includes(input.status)) {
            throw new ValidationError(`Status must be one of: ${VALID_STATUSES.join(', ')}`);
        }
        if (input.priority !== undefined && !VALID_PRIORITIES.includes(input.priority)) {
            throw new ValidationError(`Priority must be one of: ${VALID_PRIORITIES.join(', ')}`);
        }

        const task = await TaskService.update(userId, taskId, input);
        res.json({
            success: true,
            message: 'Task updated successfully',
            data: toApiTask(task),
        });
    }

    static async deleteTask(req: Request, res: Response): Promise<void> {
        const userId = parseId(req.params.userId, 'User ID');
        const taskId = parseId(req.params.id, 'Task ID');
        await TaskService.delete(userId, taskId);

        res.json({
            success: true,
            message: 'Task deleted successfully',
        });
    }
}
