import { Router } from 'express';
import { UserController } from '../controllers/userController';
import { validate } from '../middleware/validate';
import { 
    createUserSchema, 
    updateUserSchema, 
    idParamSchema,
    paginationQuerySchema 
} from '../dto/user.dto';
import { asyncHandler } from '../utils/asyncHandler';
import { authMiddleware } from '../middleware/auth';
import { ForbiddenError } from '../utils/error';
import { NextFunction, Request, Response } from 'express';

export const userRoutes = Router();

const adminOnly = (req: Request, res: Response, next: NextFunction): void => {
    if (req.user?.role !== 'admin') {
        next(new ForbiddenError('Admin access required'));
        return;
    }
    next();
};

userRoutes.use(authMiddleware, adminOnly);

userRoutes.get(
    '/',
    validate(paginationQuerySchema, 'query'),
    asyncHandler(UserController.getAll)
);

userRoutes.get(
    '/:id',
    validate(idParamSchema, 'params'),
    asyncHandler(UserController.getById)
);

userRoutes.post(
    '/',
    validate(createUserSchema),
    asyncHandler(UserController.create)
);

userRoutes.put(
    '/:id',
    validate(idParamSchema, 'params'),
    validate(updateUserSchema),
    asyncHandler(UserController.update)
);

userRoutes.delete(
    '/:id',
    validate(idParamSchema, 'params'),
    asyncHandler(UserController.delete)
);
