import { PrismaClient, TaskPriority, TaskStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const usersData = [
    { name: 'Camille Laurent', email: 'camille.laurent@kanbanflow.dev' },
    { name: 'Lucas Bernard', email: 'lucas.bernard@kanbanflow.dev' },
    { name: 'Sofia Benali', email: 'sofia.benali@kanbanflow.dev' },
    { name: 'Thomas Moreau', email: 'thomas.moreau@kanbanflow.dev' },
  ];

  const users = await Promise.all(
    usersData.map((user) =>
      prisma.user.upsert({
        where: { email: user.email },
        update: { name: user.name },
        create: user,
      }),
    ),
  );

  const existingTasksCount = await prisma.task.count();
  if (existingTasksCount === 0) {
    const [camille, lucas, sofia, thomas] = users;

    await prisma.task.createMany({
      data: [
        {
          title: 'Concevoir les maquettes du tableau Kanban',
          description:
            'Définir la hiérarchie visuelle, la palette SaaS et les états des cartes de tâches.',
          status: TaskStatus.DONE,
          priority: TaskPriority.HIGH,
          assigneeId: camille.id,
        },
        {
          title: 'Mettre en place le schéma Prisma et SQLite',
          description:
            'Modéliser les entités User et Task avec contraintes d’intégrité et données initiales.',
          status: TaskStatus.DONE,
          priority: TaskPriority.HIGH,
          assigneeId: lucas.id,
        },
        {
          title: 'Implémenter les filtres et la recherche temps réel',
          description:
            'Permettre le filtrage par statut, par membre assigné et la recherche par titre.',
          status: TaskStatus.IN_PROGRESS,
          priority: TaskPriority.MEDIUM,
          assigneeId: sofia.id,
        },
        {
          title: 'Ajouter la gestion optimiste des déplacements',
          description:
            'Mettre à jour la colonne immédiatement avec rollback automatique en cas d’erreur API.',
          status: TaskStatus.IN_PROGRESS,
          priority: TaskPriority.HIGH,
          assigneeId: camille.id,
        },
        {
          title: 'Rédiger les tests end-to-end de l’API REST',
          description:
            'Couvrir la création, la validation DTO, le changement de statut et les erreurs 404 avec Supertest.',
          status: TaskStatus.TODO,
          priority: TaskPriority.MEDIUM,
          assigneeId: thomas.id,
        },
        {
          title: 'Préparer la documentation technique du projet',
          description:
            'Détailler l’architecture, les commandes de démarrage et les choix techniques dans le README.',
          status: TaskStatus.TODO,
          priority: TaskPriority.LOW,
          assigneeId: null,
        },
      ],
    });
  }

  console.log(`Seed terminé : ${users.length} utilisateurs prêts.`);
}

main()
  .catch((error) => {
    console.error('Erreur lors du seed Prisma :', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
