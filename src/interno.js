import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://lmqundossrezspcppqis.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_kzUxNsNTBqJp2-7uvdb_4w_sAaJSXek';

const DEFAULT_API_URL =
  import.meta.env.VITE_GEO_API_URL ||
  (window.location.hostname === 'localhost'
    ? 'http://localhost:3001'
    : 'https://api-geo.alcateia.site');

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const loginView = document.getElementById('login-view');
const dashboardView = document.getElementById('dashboard-view');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const userEmailEl = document.getElementById('user-email');
const logoutBtn = document.getElementById('logout-btn');
const auditForm = document.getElementById('audit-form');
const auditStatus = document.getElementById('audit-status');
const auditSubmitBtn = document.getElementById('audit-submit-btn');
const auditsTbody = document.getElementById('audits-tbody');
const refreshBtn = document.getElementById('refresh-btn');
const apiUrlInput = document.getElementById('api-url');

apiUrlInput.value = DEFAULT_API_URL;

function setStatus(message, isError = false) {
  auditStatus.textContent = message;
  auditStatus.className = `mt-3 text-xs ${isError ? 'text-red-400' : 'text-emerald-400'}`;
  auditStatus.classList.remove('hidden');
}

function downloadBase64Pdf(base64, filename) {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

async function loadAudits() {
  const { data, error } = await supabase
    .from('geo_audits')
    .select('id, empresa_nome, cidade, score_geral, pdf_path, created_at')
    .order('created_at', { ascending: false })
    .limit(30);

  if (error) {
    auditsTbody.innerHTML = `<tr><td colspan="5" class="py-4 text-red-400">Erro ao carregar histórico: ${error.message}</td></tr>`;
    return;
  }

  if (!data || data.length === 0) {
    auditsTbody.innerHTML =
      '<tr><td colspan="5" class="py-4 text-slate-400">Nenhuma auditoria registrada ainda.</td></tr>';
    return;
  }

  auditsTbody.innerHTML = '';
  for (const row of data) {
    const tr = document.createElement('tr');
    const badgeColor =
      row.score_geral >= 70
        ? 'bg-emerald-500/20 text-emerald-300'
        : row.score_geral >= 40
          ? 'bg-amber-500/20 text-amber-300'
          : 'bg-red-500/20 text-red-300';

    tr.innerHTML = `
      <td class="py-2.5 pr-4 font-medium text-white"></td>
      <td class="py-2.5 pr-4 text-slate-300"></td>
      <td class="py-2.5 pr-4"><span class="rounded-full px-2 py-0.5 font-semibold ${badgeColor}">${row.score_geral}/100</span></td>
      <td class="py-2.5 pr-4 text-slate-400">${new Date(row.created_at).toLocaleDateString('pt-BR')}</td>
      <td class="py-2.5 text-right"></td>
    `;
    tr.children[0].textContent = row.empresa_nome;
    tr.children[1].textContent = row.cidade;

    if (row.pdf_path) {
      const btn = document.createElement('button');
      btn.textContent = 'Baixar PDF';
      btn.className = 'rounded bg-sky-600/20 px-2.5 py-1 text-sky-300 hover:bg-sky-600/40';
      btn.addEventListener('click', async () => {
        const { data: signed, error: signErr } = await supabase.storage
          .from('geo-reports')
          .createSignedUrl(row.pdf_path, 300);
        if (signErr) {
          setStatus(`Erro ao gerar link do PDF: ${signErr.message}`, true);
          return;
        }
        window.open(signed.signedUrl, '_blank', 'noopener');
      });
      tr.children[4].appendChild(btn);
    } else {
      tr.children[4].textContent = '—';
    }
    auditsTbody.appendChild(tr);
  }
}

async function syncAuthView(session) {
  if (session?.user) {
    loginView.classList.add('hidden');
    dashboardView.classList.remove('hidden');
    userEmailEl.textContent = session.user.email || '';
    await loadAudits();
  } else {
    dashboardView.classList.add('hidden');
    loginView.classList.remove('hidden');
  }
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.classList.add('hidden');
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    loginError.textContent = error.message;
    loginError.classList.remove('hidden');
    return;
  }
  await syncAuthView(data.session);
});

logoutBtn.addEventListener('click', async () => {
  await supabase.auth.signOut();
  await syncAuthView(null);
});

refreshBtn.addEventListener('click', loadAudits);

auditForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  auditSubmitBtn.disabled = true;
  setStatus('Executando crawler, análise e gerando PDF...');

  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      setStatus('Sessão expirada. Faça login novamente.', true);
      return;
    }

    const fd = new FormData(auditForm);
    const payload = {
      nome: fd.get('nome'),
      categoria: fd.get('categoria') || 'não encontrado',
      cidade: fd.get('cidade') || 'não encontrado',
      website: fd.get('website'),
      telefone: fd.get('telefone') || '',
      nota_gmn: fd.get('nota_gmn') ? Number(fd.get('nota_gmn')) : null,
      total_avaliacoes: fd.get('total_avaliacoes') ? Number(fd.get('total_avaliacoes')) : 0,
      mock: Boolean(fd.get('mock')),
    };

    const apiUrl = apiUrlInput.value.replace(/\/+$/, '');
    const res = await fetch(`${apiUrl}/api/audit`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify(payload),
    });

    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.error || `Erro HTTP ${res.status}`);
    }

    if (result.pdfBase64) {
      const safeName = String(payload.nome)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      downloadBase64Pdf(result.pdfBase64, `${safeName || 'auditoria'}-geo.pdf`);
    }

    setStatus(`Auditoria concluída: Score ${result.report.score_geral}/100. Salva no Supabase!`);
    await loadAudits();
  } catch (err) {
    setStatus(err.message || 'Erro ao executar auditoria.', true);
  } finally {
    auditSubmitBtn.disabled = false;
  }
});

(async () => {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  await syncAuthView(session);
})();
