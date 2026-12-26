// Usage: npm run set-role -- <email> <USER|MODERATOR|ADMIN>
import getPrisma, { disconnectDB } from '../config/prisma';

const ROLES = ['USER', 'MODERATOR', 'ADMIN'];

const main = async () => {
  const [email, role] = process.argv.slice(2);
  if (!email || !ROLES.includes(role)) {
    console.error('Usage: npm run set-role -- <email> <USER|MODERATOR|ADMIN>');
    process.exit(1);
  }
  const user = await getPrisma().user.update({
    where: { email },
    data: { role: role as any },
    select: { email: true, role: true },
  });
  console.log(`${user.email} is now ${user.role}`);
};

main()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(disconnectDB);
