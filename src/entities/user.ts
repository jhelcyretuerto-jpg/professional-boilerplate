import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
    OneToMany

} from 'typeorm';
import { Task } from './task';

@Entity('users')
@Index(['email'], { unique: true })
@Index(['verificationToken'], { unique: true })
@Index(['resetPasswordToken'], { unique: true })

export class User {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: 'enum', enum: ['admin', 'user'], default: 'user' })
    role!: 'admin' | 'user';

    @Column({ type: 'varchar', length: 100 })
    name!: string;

    @Column({ type: 'varchar', length: 100, unique: true })
    email!: string;

    @Column({ type: 'varchar', length: 255, select: false })
    password!: string;

    @Column({ type: 'boolean', default: true })
    isActive!: boolean;

    @Column({ type: 'boolean', default: false })
    isVerified!: boolean;

    @Column({ type: 'varchar', length: 255, nullable: true, select: false })
    verificationToken!: string | null;

    @Column({ type: 'datetime', nullable: true })
    verificationTokenExpiry!: Date | null;

    @Column({ type: 'varchar', length: 255, nullable: true, select: false })
    resetPasswordToken!: string | null;

    @Column({ type: 'datetime', nullable: true })
    resetPasswordExpires!: Date | null;


    @Column({ type: 'int', nullable: true })
    age!: number;

    @Column({
        type: 'enum',
        enum: ['male', 'female', 'other', 'prefer_not_to_say'],
        nullable: true,
        default: null,
    })
    gender!: 'male' | 'female' | 'other' | 'prefer_not_to_say' | null;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;

    @OneToMany(() => Task, task => task.user)
    tasks!: Task[];
}
