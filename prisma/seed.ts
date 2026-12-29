import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.documentShare.deleteMany();
  await prisma.document.deleteMany();
  await prisma.user.deleteMany();

  const alice = await prisma.user.create({
    data: {
      email: "alice@ajaia.demo",
      name: "Alice Chen",
    },
  });

  const bob = await prisma.user.create({
    data: {
      email: "bob@ajaia.demo",
      name: "Bob Martinez",
    },
  });

  const carol = await prisma.user.create({
    data: {
      email: "carol@ajaia.demo",
      name: "Carol Okonkwo",
    },
  });

  await prisma.document.create({
    data: {
      title: "Welcome to Ajaia Docs",
      ownerId: alice.id,
      content: JSON.stringify({
        type: "doc",
        content: [
          {
            type: "heading",
            attrs: { level: 1 },
            content: [{ type: "text", text: "Welcome" }],
          },
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "This is a sample document. Try bold, lists, and sharing with another demo user.",
              },
            ],
          },
        ],
      }),
    },
  });

  console.log("Seeded users:");
  console.log(`  Alice: ${alice.email}`);
  console.log(`  Bob:   ${bob.email}`);
  console.log(`  Carol: ${carol.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());