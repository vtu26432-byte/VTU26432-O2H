const request = require('supertest');
const app = require('../server');
const sequelize = require('../config/db');
const User = require('../models/User');
const Task = require('../models/Task');

process.env.NODE_ENV = 'test';

beforeAll(async () => {
  // Sync the database (clearing and rebuilding all tables)
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  // Close database connection
  await sequelize.close();
});

describe('Task Management API Tests', () => {
  let userToken = '';
  let createdTaskId = null;
  const testUser = {
    email: 'tester@example.com',
    password: 'password123'
  };

  describe('Authentication Endpoints', () => {
    it('should register a new user successfully', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send(testUser);

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('token');
      expect(res.body.email).toBe(testUser.email);
    });

    it('should login the registered user and return a JWT', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send(testUser);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('token');
      userToken = res.body.token;
    });

    it('should fail login with incorrect credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'wrongpassword'
        });

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Invalid email or password');
    });
  });

  describe('Tasks API Endpoints', () => {
    it('should block unauthorized requests to tasks endpoint', async () => {
      const res = await request(app)
        .get('/api/tasks');

      expect(res.status).toBe(401);
    });

    it('should create a task successfully when authenticated', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: 'Implement Unit Testing',
          description: 'Write robust backend API testing suite using Jest and Supertest.',
          status: 'In Progress'
        });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.title).toBe('Implement Unit Testing');
      expect(res.body.status).toBe('In Progress');
      createdTaskId = res.body.id;
    });

    it('should fail task creation if title is missing', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          description: 'Description only which is long enough to pass length validation'
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Task Title is required');
    });

    it('should fail task creation if description is less than 20 characters', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: 'Short description task',
          description: 'Too short'
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Description must be at least 20 characters long');
    });

    it('should fetch tasks with pagination, filters, and sorting', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .query({ status: 'In Progress' });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('tasks');
      expect(Array.isArray(res.body.tasks)).toBe(true);
      expect(res.body.tasks.length).toBeGreaterThan(0);
      expect(res.body.tasks[0].status).toBe('In Progress');
    });

    it('should fetch task stats dynamically', async () => {
      const res = await request(app)
        .get('/api/tasks/stats')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('total');
      expect(res.body.total).toBe(1);
      expect(res.body.inProgress).toBe(1);
    });

    it('should update task status', async () => {
      const res = await request(app)
        .put(`/api/tasks/${createdTaskId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ status: 'Completed' });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('Completed');
    });

    it('should delete a task', async () => {
      const res = await request(app)
        .delete(`/api/tasks/${createdTaskId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Task deleted successfully');
    });
  });
});
