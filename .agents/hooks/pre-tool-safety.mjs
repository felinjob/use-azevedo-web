#!/usr/bin/env node
/**
 * PreToolUse Safety Gate — Fail-Closed Mode (use-azevedo-web)
 *
 * No Antigravity, hooks de workspace que saem com exit code != 0 ou JSON inválido
 * sofrem fail-open. Portanto, este script SEMPRE encerra com exit code 0 e emite
 * {"decision":"deny","reason":"..."} em qualquer erro interno, JSON inválido ou
 * violação de política (.env, segredos, chaves privadas e comandos destrutivos).
 */

function respondAndExit(payload) {
  process.stdout.write(JSON.stringify(payload) + '\n');
  process.exit(0);
}

function deny(reason) {
  respondAndExit({
    decision: 'deny',
    reason,
  });
}

function allow() {
  respondAndExit({
    decision: 'allow',
  });
}

process.on('uncaughtException', (err) => {
  deny(`[FAIL-CLOSED] Exceção não tratada no portão PreToolUse: ${err?.message || 'erro desconhecido'}`);
});

process.on('unhandledRejection', (reason) => {
  deny(`[FAIL-CLOSED] Promise rejeitada no portão PreToolUse: ${String(reason)}`);
});

const ALLOWED_ENV_TEMPLATES = /^\.env\.(example|template|sample)$/i;

function isProtectedFilePath(rawPath) {
  if (typeof rawPath !== 'string' || rawPath.trim().length === 0) {
    return null;
  }

  const normalized = rawPath.replace(/\\/g, '/').trim();
  const segments = normalized.split('/').filter(Boolean);
  const baseName = segments[segments.length - 1] || '';

  if (/^\.env(\..+)?$/i.test(baseName) && !ALLOWED_ENV_TEMPLATES.test(baseName)) {
    return `Acesso bloqueado a arquivo sensível de ambiente (${baseName}). Nunca leia, edite ou exponha arquivos .env.`;
  }

  if (/\.(pem|key|p12|pfx)$/i.test(baseName) || /^(id_rsa|id_ed25519)$/i.test(baseName)) {
    return `Acesso bloqueado a chave privada/certificado (${baseName}).`;
  }

  if (segments.some((seg) => seg.toLowerCase() === '.vercel')) {
    return 'Acesso bloqueado ao diretório sensível .vercel/.';
  }

  return null;
}

const DESTRUCTIVE_COMMAND_RULES = [
  {
    pattern: /(^|[\s"'/\\=:])\.env(\.(?!example\b|template\b|sample\b)[a-zA-Z0-9_.-]+)?(?=$|[\s"'/\\;,|&><])/i,
    reason: 'Comando bloqueado: referência direta a arquivo .env detectada na linha de comando.',
  },
  {
    pattern: /\b(printenv|Get-ChildItem\s+Env:|gci\s+env:|dir\s+env:|Get-Item\s+Env:)\b/i,
    reason: 'Comando bloqueado: listagem global de variáveis de ambiente proibida para evitar vazamento de segredos.',
  },
  {
    pattern: /\$env:(SUPABASE_SERVICE_ROLE_KEY|INFINITEPAY_WEBHOOK_SECRET|DATABASE_URL|DIRECT_URL)\b|%?(SUPABASE_SERVICE_ROLE_KEY|INFINITEPAY_WEBHOOK_SECRET|DATABASE_URL|DIRECT_URL)%?/i,
    reason: 'Comando bloqueado: tentativa de inspecionar ou manipular variável secreta crítica na linha de comando.',
  },
  {
    pattern: /\bgit\s+reset\s+--hard\b/i,
    reason: 'Comando destrutivo bloqueado: git reset --hard descartaria trabalho não comitado.',
  },
  {
    pattern: /\bgit\s+push\s+(?:[^\n;]*\s+)?(--force(?!-with-lease)|-f)\b/i,
    reason: 'Comando destrutivo bloqueado: git push --force/-f proibido.',
  },
  {
    pattern: /\bgit\s+clean\s+-[a-zA-Z]*f[a-zA-Z]*\b/i,
    reason: 'Comando destrutivo bloqueado: git clean forçado apagaria arquivos não rastreados.',
  },
  {
    pattern: /\bprisma\s+(migrate\s+reset|db\s+push\s+[^\n;]*--force-reset)\b/i,
    reason: 'Comando destrutivo bloqueado: reset destrutivo do banco Prisma/Supabase proibido.',
  },
  {
    pattern: /\b(DROP\s+TABLE|DROP\s+SCHEMA|TRUNCATE\s+TABLE)\b/i,
    reason: 'Comando SQL destrutivo bloqueado (DROP/TRUNCATE).',
  },
  {
    pattern: /\brm\s+-[a-zA-Z]*r[a-zA-Z]*f[a-zA-Z]*\s+(\/|~|\.|src\b|prisma\b|public\b|\.git\b)/i,
    reason: 'Comando destrutivo bloqueado: rm -rf sobre diretório crítico do projeto.',
  },
  {
    pattern: /\b(Remove-Item|ri|del|erase|rmdir|rd)\b[^\n;]*(-Recurse\b[^\n;]*-Force\b|-Force\b[^\n;]*-Recurse\b)[^\n;]*(^|[\s"'\\/])(\.|src|prisma|public|\.git)(?=$|[\s"'\\/])/i,
    reason: 'Comando PowerShell destrutivo bloqueado: Remove-Item recursivo forçado sobre diretório crítico.',
  },
];

function checkToolCall(payload) {
  if (!payload || typeof payload !== 'object' || !payload.toolCall || typeof payload.toolCall !== 'object') {
    deny('[FAIL-CLOSED] Payload PreToolUse ausente ou malformado (campo toolCall obrigatório).');
    return;
  }

  const toolName = String(payload.toolCall.name || '').toLowerCase();
  const args = payload.toolCall.args && typeof payload.toolCall.args === 'object' ? payload.toolCall.args : {};

  if (toolName === 'read_file' || toolName === 'edit_file' || toolName === 'write_file') {
    const targetPath = args.Path ?? args.path ?? args.TargetFile ?? '';
    const pathViolation = isProtectedFilePath(targetPath);
    if (pathViolation) {
      deny(pathViolation);
      return;
    }

    if (toolName === 'write_file' || toolName === 'edit_file') {
      const candidateBodies = [
        typeof args.Content === 'string' ? args.Content : '',
        typeof args.Replacement === 'string' ? args.Replacement : '',
        Array.isArray(args.Edits) ? args.Edits.map((e) => e?.Replacement || '').join('\n') : '',
      ].join('\n');

      if (/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(candidateBodies)) {
        deny('Escrita bloqueada: chave privada PEM literal detectada no conteúdo do arquivo.');
        return;
      }
    }

    allow();
    return;
  }

  if (toolName === 'run_command') {
    const commandLine = typeof args.CommandLine === 'string' ? args.CommandLine : (typeof args.command === 'string' ? args.command : '');
    if (!commandLine.trim()) {
      deny('[FAIL-CLOSED] run_command recebido sem CommandLine válida.');
      return;
    }

    for (const rule of DESTRUCTIVE_COMMAND_RULES) {
      if (rule.pattern.test(commandLine)) {
        deny(rule.reason);
        return;
      }
    }

    allow();
    return;
  }

  allow();
}

function main() {
  const chunks = [];
  process.stdin.on('data', (chunk) => chunks.push(chunk));
  process.stdin.on('error', (err) => {
    deny(`[FAIL-CLOSED] Erro de leitura no stdin do PreToolUse: ${err?.message || 'erro desconhecido'}`);
  });
  process.stdin.on('end', () => {
    try {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        deny('[FAIL-CLOSED] Entrada vazia recebida no portão PreToolUse.');
        return;
      }
      const parsed = JSON.parse(raw);
      checkToolCall(parsed);
    } catch (err) {
      deny(`[FAIL-CLOSED] JSON inválido no portão PreToolUse: ${err?.message || 'falha de parse'}`);
    }
  });
}

main();
