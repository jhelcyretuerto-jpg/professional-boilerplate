import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserRole1794887579425 implements MigrationInterface {
    name = 'AddUserRole1794887579425';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE \`users\`
            ADD \`role\` enum('admin','user') NOT NULL DEFAULT 'user'`
        );
        await queryRunner.query(
            `UPDATE \`users\`
            SET \`role\` = 'admin'
            WHERE \`id\` = (SELECT \`id\` FROM (SELECT MIN(\`id\`) AS \`id\` FROM \`users\`) AS \`first_user\`)`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`users\` DROP COLUMN \`role\``);
    }
}
