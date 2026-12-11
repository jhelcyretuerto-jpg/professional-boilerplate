import {
        Entity,
        PrimaryGeneratedColumn,
        Column,
        CreateDateColumn,
        UpdateDateColumn,
        ManyToOne,
        JoinColumn
    } from 'typeorm';
import { User } from './user';

@Entity('tasks')
export class Task {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column('varchar', { length: 255 })
    title!: string;
    
    @Column({ type: 'text', nullable: true })
    description!: string | null;

    @Column({
        type: 'enum',
        enum: ['pending', 'in progress', 'completed'],
        default: 'pending'
    })
    status!: 'pending' | 'in progress' | 'completed';

    @Column({
        type: 'enum',
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    })
    priority!: 'low' | 'medium' | 'high';
    
    @Column ({ type: 'date', nullable: true })
    dueDate!: Date | null;

    @UpdateDateColumn()
    updatedAt!: Date;

    @CreateDateColumn()
    createdAt!: Date;

    @ManyToOne(() => User, user => user.tasks, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'userId' })
    user!: User;

    @Column ({ type : "int"})
    userId!: number;
}