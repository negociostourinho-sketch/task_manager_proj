import { PrismaClient, UserRole, ProjectType, TaskStatus, ChecklistStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const passwordHash = await bcrypt.hash('123456', 10)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      name: 'Administrador',
      email: 'admin@example.com',
      password: passwordHash,
      role: UserRole.ADMIN,
    },
  })

  const operator = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      name: 'Operador Teste',
      email: 'user@example.com',
      password: passwordHash,
      role: UserRole.OPERATOR,
    },
  })

  const company = await prisma.project.create({
    data: {
      type: ProjectType.COMPANY,
      name: 'Empresa Alpha Ltda',
      corporateName: 'Empresa Alpha Ltda',
      cnpj: '12345678000199',
      email: 'contato@alpha.com',
      phone: '11999999999',
      responsible: 'João Silva',
      value: 5000,
    },
  })

  const project = await prisma.project.create({
    data: {
      type: ProjectType.PROJECT,
      name: 'Projeto Beta',
      description: 'Implementação de sistema interno',
      value: 20000,
    },
  })

  await prisma.task.createMany({
    data: [
      {
        title: 'Configurar servidor',
        description: 'Subir instância na AWS',
        status: TaskStatus.PENDING,
        dueDate: new Date(new Date().setDate(new Date().getDate() + 7)),
        projectId: project.id,
        assignedToId: admin.id,
      },
      {
        title: 'Preparar contrato',
        description: 'Gerar contrato de prestação de serviços',
        status: TaskStatus.COMPLETED,
        dueDate: new Date(new Date().setDate(new Date().getDate() - 5)),
        projectId: company.id,
        assignedToId: operator.id,
      },
    ],
  })

  await prisma.checklist.createMany({
    data: [
      {
        title: 'Checklist de onboard',
        description: 'Passos para integração inicial do cliente',
        status: ChecklistStatus.PENDING,
        projectId: company.id,
      },
      {
        title: 'Checklist de segurança',
        description: 'Validação de acessos e permissões',
        status: ChecklistStatus.OVERDUE,
        dueDate: new Date(new Date().setDate(new Date().getDate() - 3)),
        projectId: project.id,
      },
    ],
  })

  console.log('Seed concluído com sucesso!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
