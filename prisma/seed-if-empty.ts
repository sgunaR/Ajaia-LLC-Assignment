import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const count = await prisma.user.count();
  if (count > 0) {
    console.log("Users already exist; skipping seed.");
    return;
  }

  const alice = await prisma.user.create({
    data: { email: "alice@ajaia.demo", name: "Alice Chen" },
  });
  await prisma.user.create({
    data: { email: "bob@ajaia.demo", name: "Bob Martinez" },
  });
  await prisma.user.create({
    data: { email: "carol@ajaia.demo", name: "Carol Okonkwo" },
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
                text: "Sample document on Render. Try sharing with another demo user.",
              },
            ],
          },
        ],
      }),
    },
  });

  console.log("Seeded demo users and welcome document.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());