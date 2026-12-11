import { AppDataSource } from '../config/data-source';
import { Task } from '../entities/task';
import { User } from '../entities/user';
import { NotFoundError, ValidationError } from '../utils/error';

const taskRepository = AppDataSource.getRepository(Task);
const userRepository = AppDataSource.getRepository(User);

export interface CreateTaskInput {
    title: string;
    description?: string | null;
    status?: 'pending' | 'in-progress' | 'completed';
    priority?: 'low' | 'medium' | 'high';
    dueDate?: string | null;
}

export type UpdateTaskInput = Partial<CreateTaskInput>;

export class TaskService {
    static async findAll(): Promise<Task[]> {
        return taskRepository.find({
            relations: { user: true },
            order: { createdAt: 'DESC' },
        });
    }

    static async findByUser(userId: number): Promise<Task[]> {
        await this.ensureUserExists(userId);

        return taskRepository.find({
            where: { userId },
            order: { createdAt: 'DESC' },
        });
    }

    static async create(userId: number, input: CreateTaskInput): Promise<Task> {
        await this.ensureUserExists(userId);

        if (!input.title?.trim()) {
            throw new ValidationError('Title is required');
        }

        const task = taskRepository.create({
            title: input.title.trim(),
            description: input.description ?? null,
            status: input.status === 'in-progress'
                ? 'in progress'
                : input.status ?? 'pending',
            priority: input.priority ?? 'medium',
            dueDate: input.dueDate ? new Date(input.dueDate) : null,
            userId,
        });

        return taskRepository.save(task);
    }

    static async update(
        userId: number,
        taskId: number,
        input: UpdateTaskInput
    ): Promise<Task> {
        const task = await taskRepository.findOne({
            where: { id: taskId, userId },
        });

        if (!task) {
            throw new NotFoundError('Task', taskId);
        }

        if (input.title !== undefined) {
            if (!input.title.trim()) {
                throw new ValidationError('Title cannot be empty');
            }
            task.title = input.title.trim();
        }

        if (input.description !== undefined) {
            task.description = input.description;
        }
        if (input.status !== undefined) {
            task.status = input.status === 'in-progress'
                ? 'in progress'
                : input.status;
        }
        if (input.priority !== undefined) {
            task.priority = input.priority;
        }
        if (input.dueDate !== undefined) {
            if (!input.dueDate) {
                task.dueDate = null;
            } else {
                const dueDate = new Date(input.dueDate);
                if (Number.isNaN(dueDate.getTime())) {
                    throw new ValidationError('Due date must be a valid date');
                }
                task.dueDate = dueDate;
            }
        }

        return taskRepository.save(task);
    }

    static async delete(userId: number, taskId: number): Promise<void> {
        const task = await taskRepository.findOne({
            where: { id: taskId, userId },
        });

        if (!task) {
            throw new NotFoundError('Task', taskId);
        }

        await taskRepository.remove(task);
    }

    private static async ensureUserExists(userId: number): Promise<void> {
        const user = await userRepository.findOne({ where: { id: userId } });

        if (!user) {
            throw new NotFoundError('User', userId);
        }
    }
}