<?php
/*
  SouzaX Finanças — dados do banco (somente leitura)
  Autor: Marcos Souza (SouzaX) · github.com/Souzax007

  GET api/banco.php             → contas, transações e investimentos do MeuPluggy
  GET api/banco.php?atualizar=1 → ignora o cache e busca de novo na Pluggy
*/
define('SOUZAX', true);
define('SOUZAX_RAIZ', dirname(__DIR__));

require_once SOUZAX_RAIZ . '/includes/seguranca.php';
require_once SOUZAX_RAIZ . '/includes/pluggy.php';

const SOUZAX_CACHE_BANCO = 10 * 60;   // o MeuPluggy só atualiza 1x por dia; 10 min basta
const SOUZAX_ATUALIZAR_MIN = 60;      // "Atualizar agora" no máximo 1x por minuto
const SOUZAX_DADOS_VERSAO = 8;        // muda quando o formato da resposta muda: descarta o cache antigo da sessão

souzax_cabecalhos_seguros();
souzax_iniciar_sessao();
souzax_exigir_login_api();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    header('Allow: GET');
    souzax_json(['ok' => false, 'erro' => 'Método não permitido.'], 405);
}

$cache = $_SESSION['souzax_banco'] ?? null;
$forcar = ($_GET['atualizar'] ?? '') === '1'
    && (time() - (int) ($_SESSION['souzax_banco_forcado'] ?? 0)) >= SOUZAX_ATUALIZAR_MIN;

if (!$forcar && is_array($cache) && ($cache['ate'] ?? 0) > time() && ($cache['versao'] ?? 0) === SOUZAX_DADOS_VERSAO) {
    session_write_close();
    souzax_json(['ok' => true, 'cache' => true] + $cache['dados']);
}

try {
    $dados = (new SouzaxPluggy())->tudo();
    $dados['geradoEm'] = date(DATE_ATOM);
    $_SESSION['souzax_banco'] = ['ate' => time() + SOUZAX_CACHE_BANCO, 'versao' => SOUZAX_DADOS_VERSAO, 'dados' => $dados];
    if ($forcar) $_SESSION['souzax_banco_forcado'] = time();
    session_write_close();
    souzax_json(['ok' => true, 'cache' => false] + $dados);
} catch (SouzaxPluggyErro $e) {
    session_write_close();
    souzax_json(['ok' => false, 'erro' => $e->getMessage()], 502);
} catch (Throwable $e) {
    error_log('SouzaX banco: ' . get_class($e) . ' em ' . basename($e->getFile()) . ':' . $e->getLine());
    session_write_close();
    souzax_json(['ok' => false, 'erro' => 'Erro inesperado ao ler os dados do banco.'], 500);
}
