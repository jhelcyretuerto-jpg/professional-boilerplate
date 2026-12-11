import { AppDataSource } from '../config/data-source';
import { User } from '../entities/user';
import { NotFoundError, ConflictError } from '../utils/error';
import bcrypt from 'bcrypt';
import { createLogger } from '../utils/logger';

const logger = createLogger('UserService');
const userRepository = AppDataSource.getRepository(User);

interface FindAllOptions {
    page: number;
    limit: number;
    sort: string;
    order: 'ASC' | 'DESC';
}

type Gender = 'male' | 'female' | 'other' | 'prefer_not_to_say';

export class UserService {
    static async findAll(options: FindAllOptions): Promise<[User[], number]> {
        const { page, limit, sort, order } = options;
        const skip = (page - 1) * limit;
        
        return userRepository.findAndCount({
            select: {'id': true, 'name': true, 'email': true, 'role': true, 'isActive': true, 'age': true, 'gender': true, 'createdAt': true, 'updatedAt': true},
            order: { [sort]: order },
            skip,
            take: limit,
        });
    }

    static async findById(id: number): Promise<User> {
        const user = await userRepository.findOne({
            where: { id },
            select: {'id': true, 'name': true, 'email': true, 'role': true, 'isActive': true, 'age': true, 'gender': true, 'createdAt': true, 'updatedAt': true},
        });
        
        if (!user) {
            throw new NotFoundError('User', id);
        }
        
        return user;
    }

    static async create(data: { 
        name: string; 
        email: string; 
        password: string; 
        age?: number;
        gender?: Gender;
    }): Promise<User> {
        const existing = await userRepository.findOne({ 
            where: { email: data.email } 
        });
        
        if (existing) {
            throw new ConflictError('A user with this email already exists');
        }
        
        const hashedPassword = await bcrypt.hash(data.password, 10);
        const adminCount = await userRepository.count({ where: { role: 'admin' } });
        
        const user = userRepository.create({
            ...data,
            password: hashedPassword,
            role: adminCount === 0 ? 'admin' : 'user',
            isActive: true,
            isVerified: true,
            verificationToken: null,
            verificationTokenExpiry: null,
        });
        
        const savedUser = await userRepository.save(user);
        delete (savedUser as any).password;
        
        return savedUser;
    }

    static async update(id: number, data: Partial<User>): Promise<User> {
        const user = await userRepository.findOne({ where: { id } });
        
        if (!user) {
            throw new NotFoundError('User', id);
        }
        
        if (data.email && data.email !== user.email) {
            const existing = await userRepository.findOne({ 
                where: { email: data.email } 
            });
            
            if (existing) {
                throw new ConflictError('A user with this email already exists');
            }
        }
        
        Object.assign(user, data);
        
        return userRepository.save(user);
    }

    static async delete(id: number): Promise<void> {
        const user = await userRepository.findOne({ where: { id } });
        
        if (!user) {
            throw new NotFoundError('User', id);
        }
        
        await userRepository.remove(user);
    }
}
