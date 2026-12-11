import { MigrationInterface, QueryRunner } from 'typeorm';

export class VerifyAdminCreatedUsers1794887579426 implements MigrationInterface {
    name = 'VerifyAdminCreatedUsers1794887579426';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `UPDATE \`users\`
            SET \`isVerified\` = 1
            WHERE \`isVerified\` = 0 AND \`verificationToken\` IS NULL`
        );
    }

    public async down(): Promise<void> {
        // Verification state should not be reverted after accounts have been enabled.
    }
}
