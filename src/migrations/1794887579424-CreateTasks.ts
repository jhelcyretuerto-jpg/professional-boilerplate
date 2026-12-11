import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTasks1794887579424 implements MigrationInterface {
    name = 'CreateTasks1794887579424';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TABLE \`tasks\` (
                \`id\` int NOT NULL AUTO_INCREMENT,
                \`title\` varchar(255) NOT NULL,
                \`description\` text NULL,
                \`status\` enum('pending','in progress','completed') NOT NULL DEFAULT 'pending',
                \`priority\` enum('low','medium','high') NOT NULL DEFAULT 'medium',
                \`dueDate\` date NULL,
                \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
                \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                \`userId\` int NOT NULL,
                PRIMARY KEY (\`id\`),
                INDEX \`IDX_tasks_userId\` (\`userId\`)
            ) ENGINE=InnoDB`
        );
        await queryRunner.query(
            `ALTER TABLE \`tasks\`
            ADD CONSTRAINT \`FK_tasks_userId\`
            FOREIGN KEY (\`userId\`) REFERENCES \`users\`(\`id\`)
            ON DELETE CASCADE ON UPDATE NO ACTION`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE \`tasks\` DROP FOREIGN KEY \`FK_tasks_userId\``
        );
        await queryRunner.query(`DROP INDEX \`IDX_tasks_userId\` ON \`tasks\``);
        await queryRunner.query(`DROP TABLE \`tasks\``);
    }
}
