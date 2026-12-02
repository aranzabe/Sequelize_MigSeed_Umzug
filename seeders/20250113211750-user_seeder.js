import { genUsers } from '../factories/userFactory.js';

export async function up({ context: queryInterface }) {
  // await queryInterface.bulkInsert('personas', [{
  //   dni: "100A",
  //   nombre: "Another persona",
  //   clave: "999",
  //   tfno: "99999",
  //   edad: 45
  //  }], {});
  const usuariosGenerados = await genUsers(4);
  await queryInterface.bulkInsert('personas', usuariosGenerados, {});
}

export async function down({ context: queryInterface }) {
  await queryInterface.bulkDelete('personas', null, {});
}
