import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { AllExceptionsFilter } from '../src/common/filters/http-exception.filter';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Kanban API (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const createdTaskIds: string[] = [];

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());

    await app.init();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    if (createdTaskIds.length > 0) {
      await prisma.task.deleteMany({
        where: { id: { in: createdTaskIds } },
      });
    }
    await app.close();
  });

  it('GET /health retourne exactement {"status":"ok","ref":"mangue-42"}', async () => {
    const response = await request(app.getHttpServer())
      .get('/health')
      .expect(200);

    expect(response.body).toEqual({
      status: 'ok',
      ref: 'mangue-42',
    });
  });

  it('GET /users retourne la liste des utilisateurs disponibles', async () => {
    const response = await request(app.getHttpServer())
      .get('/users')
      .expect(200);

    const users = response.body as Array<{
      id: string;
      name: string;
      email: string;
    }>;
    expect(Array.isArray(users)).toBe(true);
    expect(users.length).toBeGreaterThanOrEqual(1);
    expect(users[0]).toHaveProperty('id');
    expect(users[0]).toHaveProperty('name');
    expect(users[0]).toHaveProperty('email');
  });

  it('POST /tasks rejette un payload invalide avec 400', async () => {
    await request(app.getHttpServer())
      .post('/tasks')
      .send({
        title: '   ',
        priority: 'URGENT',
        unknownField: 'not-allowed',
      })
      .expect(400);
  });

  it('GET /tasks/:id retourne 404 pour une tâche inexistante', async () => {
    await request(app.getHttpServer())
      .get('/tasks/non-existent-task-id')
      .expect(404);
  });

  it('exécute le cycle complet CRUD + statut + assignation + filtres', async () => {
    const usersRes = await request(app.getHttpServer())
      .get('/users')
      .expect(200);
    const firstUserId = (usersRes.body as Array<{ id: string }>)[0].id;

    // 1. Création (201)
    const createRes = await request(app.getHttpServer())
      .post('/tasks')
      .send({
        title: 'E2E Task Mangue',
        description: 'Vérification Supertest',
        priority: 'HIGH',
      })
      .expect(201);

    const createdTask = createRes.body as {
      id: string;
      title: string;
      status: string;
      priority: string;
      assigneeId: string | null;
    };
    createdTaskIds.push(createdTask.id);

    expect(createdTask.title).toBe('E2E Task Mangue');
    expect(createdTask.status).toBe('TODO');
    expect(createdTask.priority).toBe('HIGH');

    // 2. Changement de statut (PATCH /tasks/:id/status)
    const statusRes = await request(app.getHttpServer())
      .patch(`/tasks/${createdTask.id}/status`)
      .send({ status: 'IN_PROGRESS' })
      .expect(200);

    expect((statusRes.body as { status: string }).status).toBe('IN_PROGRESS');

    // 3. Assignation d'un utilisateur (PATCH /tasks/:id/assign)
    const assignRes = await request(app.getHttpServer())
      .patch(`/tasks/${createdTask.id}/assign`)
      .send({ assigneeId: firstUserId })
      .expect(200);

    expect((assignRes.body as { assigneeId: string | null }).assigneeId).toBe(
      firstUserId,
    );

    // 4. Filtres (status + assigneeId + search)
    const filterRes = await request(app.getHttpServer())
      .get('/tasks')
      .query({
        status: 'IN_PROGRESS',
        assigneeId: firstUserId,
        search: 'Mangue',
      })
      .expect(200);

    const filteredTasks = filterRes.body as Array<{ id: string }>;
    expect(filteredTasks.some((t) => t.id === createdTask.id)).toBe(true);

    // 5. Retrait d'assignation
    const unassignRes = await request(app.getHttpServer())
      .patch(`/tasks/${createdTask.id}/assign`)
      .send({ assigneeId: null })
      .expect(200);

    expect(
      (unassignRes.body as { assigneeId: string | null }).assigneeId,
    ).toBeNull();

    // 6. Suppression (204)
    await request(app.getHttpServer())
      .delete(`/tasks/${createdTask.id}`)
      .expect(204);

    // 7. Confirmation 404 après suppression
    await request(app.getHttpServer())
      .get(`/tasks/${createdTask.id}`)
      .expect(404);
  });
});
