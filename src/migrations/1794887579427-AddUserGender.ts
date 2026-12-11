import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserGender1794887579427 implements MigrationInterface {
    name = 'AddUserGender1794887579427';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE \`users\`
            ADD \`gender\` enum('male','female','other','prefer_not_to_say') NULL`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`users\` DROP COLUMN \`gender\``);
    }
}
