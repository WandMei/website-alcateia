import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const SSH_HOST = process.env.DEPLOY_SSH_HOST || 'giaproducao';
const REMOTE_DIST = process.env.DEPLOY_REMOTE_PATH || '/opt/stacks/alcateia-site/dist';
const DIST_DIR = resolve(process.cwd(), 'dist');

if (!existsSync(resolve(DIST_DIR, 'index.html'))) {
  console.error('Erro: dist/index.html não encontrado. Rode "npm run build" primeiro.');
  process.exit(1);
}

console.log(`Empacotando dist/index.html e dist/assets para ${SSH_HOST}:${REMOTE_DIST}...`);

const tar = spawnSync('tar', ['-czf', '-', '-C', DIST_DIR, 'index.html', 'assets'], {
  maxBuffer: 50 * 1024 * 1024,
});

if (tar.status !== 0) {
  console.error('Erro ao compactar dist/:', tar.stderr?.toString());
  process.exit(tar.status ?? 1);
}

const remoteCmd = `tar -xzf - -C ${REMOTE_DIST} && chmod 644 ${REMOTE_DIST}/index.html && chmod 644 ${REMOTE_DIST}/assets/*`;
const ssh = spawnSync('ssh', ['-o', 'BatchMode=yes', '-o', 'ConnectTimeout=10', SSH_HOST, remoteCmd], {
  input: tar.stdout,
  stdio: ['pipe', 'inherit', 'inherit'],
});

if (ssh.status !== 0) {
  console.error(
    `\nFalha no deploy via SSH (código ${ssh.status}). Verifique se o host "${SSH_HOST}" e a chave privada estão configurados em ~/.ssh/config.`
  );
  process.exit(ssh.status ?? 1);
}

console.log('Deploy concluído com sucesso em produção!');
