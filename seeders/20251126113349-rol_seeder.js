export async function up({ context: queryInterface }) {
  await queryInterface.bulkInsert('roles', [
    {
      id: 1,
      descripcion: 'Admin',
    },
    {
      id: 2,
      descripcion: 'User',
    },
  ], {});
}

export async function down({ context: queryInterface }) {
  await queryInterface.bulkDelete('roles', null, {});
}
