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

const ownUserOnly = (req: Request, res: Response, next: NextFunction): void => {
    const loggedInId = req.user?.userId;
    const urlId = Number(req.params.id);

    if (!loggedInId || (req.user?.role !== 'admin' && loggedInId !== urlId)) {
        next(new ForbiddenError('You can only access your own profile'));
        return;
    }
    next();
};

userRoutes.use(authMiddleware);

userRoutes.get(
    '/',
    adminOnly,
    validate(paginationQuerySchema, 'query'),
    asyncHandler(UserController.getAll)
);

userRoutes.get(
    '/:id',
    ownUserOnly,
    validate(idParamSchema, 'params'),
    asyncHandler(UserController.getById)
);

userRoutes.post(
    '/',
    adminOnly,
    validate(createUserSchema),
    asyncHandler(UserController.create)
);

userRoutes.put(
    '/:id',
    adminOnly,
    validate(idParamSchema, 'params'),
    validate(updateUserSchema),
    asyncHandler(UserController.update)
);

userRoutes.delete(
    '/:id',
    adminOnly,
    validate(idParamSchema, 'params'),
    asyncHandler(UserController.delete)
);
