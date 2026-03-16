'use strict';
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

module.exports = {
  async up(queryInterface, Sequelize) {
    // IDs predefinidos para mantener relaciones
    const user1Id = uuidv4();
    const user2Id = uuidv4();
    const project1Id = uuidv4();
    const project2Id = uuidv4();

    // Hashear contraseñas
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // Crear usuarios de prueba
    await queryInterface.bulkInsert('users', [
      {
        id: user1Id,
        name: 'Ana García',
        email: 'ana@caju.com',
        password: hashedPassword,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: user2Id,
        name: 'Carlos López',
        email: 'carlos@caju.com',
        password: hashedPassword,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);

    // Crear proyectos
    await queryInterface.bulkInsert('projects', [
      {
        id: project1Id,
        name: 'Landing Page Cliente ABC',
        description: 'Desarrollo de landing page enfocada en conversión para el cliente ABC Corp.',
        ownerId: user1Id,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: project2Id,
        name: 'Chatbot WhatsApp XYZ',
        description: 'Implementación de agente de IA para atención al cliente en WhatsApp.',
        ownerId: user2Id,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);

    // Crear miembros de proyecto
    await queryInterface.bulkInsert('project_members', [
      {
        id: uuidv4(),
        projectId: project1Id,
        userId: user1Id,
        role: 'owner',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        projectId: project1Id,
        userId: user2Id,
        role: 'member',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        projectId: project2Id,
        userId: user2Id,
        role: 'owner',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        projectId: project2Id,
        userId: user1Id,
        role: 'member',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);

    // Crear tareas de prueba (6 tareas distribuidas)
    await queryInterface.bulkInsert('tasks', [
      // Proyecto 1 - Landing Page
      {
        id: uuidv4(),
        title: 'Diseñar wireframes',
        description: 'Crear wireframes de baja fidelidad para la landing page',
        status: 'done',
        priority: 'high',
        projectId: project1Id,
        assignedTo: user1Id,
        dueDate: '2026-03-15',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        title: 'Desarrollar sección hero',
        description: 'Implementar la sección hero con CTA principal',
        status: 'in_progress',
        priority: 'high',
        projectId: project1Id,
        assignedTo: user2Id,
        dueDate: '2026-03-18',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        title: 'Optimizar SEO',
        description: 'Agregar meta tags, schema markup y optimizar imágenes',
        status: 'todo',
        priority: 'medium',
        projectId: project1Id,
        assignedTo: null,
        dueDate: '2026-03-25',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      // Proyecto 2 - Chatbot
      {
        id: uuidv4(),
        title: 'Configurar Evolution API',
        description: 'Setup inicial de Evolution API para conexión con WhatsApp',
        status: 'done',
        priority: 'high',
        projectId: project2Id,
        assignedTo: user2Id,
        dueDate: '2026-03-10',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        title: 'Entrenar modelo de IA',
        description: 'Preparar dataset y fine-tune del modelo para el cliente',
        status: 'in_progress',
        priority: 'high',
        projectId: project2Id,
        assignedTo: user1Id,
        dueDate: '2026-03-20',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        title: 'Crear flujos de conversación',
        description: 'Diseñar flujos en Typebot para casos de uso principales',
        status: 'todo',
        priority: 'medium',
        projectId: project2Id,
        assignedTo: user2Id,
        dueDate: '2026-03-28',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('tasks', null, {});
    await queryInterface.bulkDelete('project_members', null, {});
    await queryInterface.bulkDelete('projects', null, {});
    await queryInterface.bulkDelete('users', null, {});
  }
};
