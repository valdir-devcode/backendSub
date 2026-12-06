// prisma/seed-test-users.ts
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import argon2 from 'argon2';
import crypto from 'crypto';

// 1. Lê a URL do .env (obrigatório para o adapter do Prisma 7)
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('❌ DATABASE_URL não encontrada. Adicione-a ao seu arquivo .env na raiz do projeto.');
  process.exit(1);
}

// 2. Configura o adapter e o cliente
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

// Mesmos parâmetros do seu Argon2HashProvider
const ARGON2_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 65536, // 64 MB
  timeCost: 3,
  parallelism: 1,
};

if (process.env.NODE_ENV === 'production') {
  console.error('🚫 SEED DE TESTE BLOQUEADO EM PRODUÇÃO');
  process.exit(1);
}

function gerarSenhaSegura(): string {
  const U = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const L = 'abcdefghijkmnopqrstuvwxyz';
  const D = '23456789';
  const S = '!@#$%^&*()_+-=[]{};:,.'; // Sem < > para evitar problemas de XSS/parse
  
  const pick = (s: string) => s[crypto.randomInt(s.length)];
  
  // Garante pelo menos 1 de cada tipo
  let p = pick(U) + pick(L) + pick(D) + pick(S);
  
  // Completa até 12 caracteres
  const allChars = U + L + D + S;
  for (let i = 0; i < 8; i++) {
    p += pick(allChars);
  }
  
  // Embaralha
  return p.split('').sort(() => crypto.randomInt(2) - 1).join('');
}

async function main() {
  console.log('🔄 Gerando usuários de teste com Argon2id...\n');
  
  const usernames = ['alice', 'bob', 'carol']; // Passam no validateUsername (3-15 chars, minúsculas)
  
  for (const username of usernames) {
    const password = gerarSenhaSegura();
    const passwordHash = await argon2.hash(password, ARGON2_OPTIONS);
    const nomeGlobal = username.charAt(0).toUpperCase() + username.slice(1);
    
    // REMOVIDO: status, pois você optou por não ter essa coluna no schema
    await prisma.user.upsert({
      where: { username },
      update: { 
        passwordHash, 
        nomeGlobal,
        tokenVersion: 0,
      },
      create: { 
        username, 
        nomeGlobal, 
        passwordHash, 
        role: 'USER',
        tokenVersion: 0,
      },
    });
    
    console.log(`✅ Usuário criado:`);
    console.log(`   Username : ${username}`);
    console.log(`   Senha    : ${password}`);
    console.log(`   Nome     : ${nomeGlobal}`);
    console.log('-----------------------------------');
  }
  
  console.log('🎉 Usuários de teste criados com sucesso!');
}

main()
  .catch((e) => {
    console.error('❌ Erro ao criar usuários:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });