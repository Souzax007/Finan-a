<?php
/*
  SouzaX Finanças — sessão, login e proteções comuns
  Autor: Marcos Souza (SouzaX) · github.com/Souzax007
*/
defined('SOUZAX') || exit;

const SOUZAX_SESSAO_INATIVA = 30 * 60;   // sai sozinho após 30 min sem uso
const SOUZAX_TENTATIVAS     = 5;         // erros de senha antes de bloquear
const SOUZAX_BLOQUEIO       = 15 * 60;   // tempo de bloqueio após errar demais

function souzax_https(): bool
{
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
}

/** Cabeçalhos que valem para todas as respostas da aplicação. */
function souzax_cabecalhos_seguros(): void
{
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header("Content-Security-Policy: frame-ancestors 'none'");
    header('Referrer-Policy: no-referrer');
    header('Cache-Control: no-store, max-age=0');
    if (souzax_https()) header('Strict-Transport-Security: max-age=31536000');
}

function souzax_iniciar_sessao(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) return;
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_name('SOUZAXSESS');
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => souzax_base_path(),   // o cookie só vale dentro da pasta da aplicação
        'secure'   => souzax_https(),
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    session_start();

    if (!empty($_SESSION['souzax_usuario'])) {
        if (time() - ($_SESSION['souzax_visto'] ?? 0) > SOUZAX_SESSAO_INATIVA) {
            souzax_encerrar_sessao();
            session_start();
            return;
        }
        $_SESSION['souzax_visto'] = time();
    }
}

/** Pasta da aplicação na URL (ex.: /usuario/public/.../Finan-a/), também quando chamada de api/. */
function souzax_base_path(): string
{
    $script = str_replace('\\', '/', $_SERVER['SCRIPT_NAME'] ?? '/');
    $dir = rtrim(dirname($script), '/');
    if (basename($dir) === 'api') $dir = dirname($dir);
    return ($dir === '' || $dir === '.') ? '/' : $dir . '/';
}

function souzax_logado(): bool
{
    return !empty($_SESSION['souzax_usuario']);
}

/** Páginas: sem login, manda para a tela de entrada. */
function souzax_exigir_login_pagina(): void
{
    if (souzax_logado()) return;
    header('Location: login.php', true, 303);
    exit;
}

/** API: sem login, responde 401 em JSON. */
function souzax_exigir_login_api(): void
{
    if (souzax_logado()) return;
    souzax_json(['ok' => false, 'erro' => 'Sessão expirada. Entre de novo.'], 401);
}

function souzax_json(array $dados, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($dados, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function souzax_csrf(): string
{
    if (empty($_SESSION['souzax_csrf'])) $_SESSION['souzax_csrf'] = bin2hex(random_bytes(32));
    return $_SESSION['souzax_csrf'];
}

function souzax_csrf_valido(?string $token): bool
{
    return is_string($token) && !empty($_SESSION['souzax_csrf']) && hash_equals($_SESSION['souzax_csrf'], $token);
}

function souzax_encerrar_sessao(): void
{
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', ['expires' => time() - 3600, 'path' => $p['path'], 'secure' => $p['secure'], 'httponly' => true, 'samesite' => 'Strict']);
    }
    session_destroy();
}

/* ---------- Senha ---------- */

/** Hash da senha, criado por config/criar-senha.php (arquivo fora do git). */
function souzax_hash_senha(): ?string
{
    $arquivo = SOUZAX_RAIZ . '/config/acesso.php';
    if (!is_file($arquivo)) return null;
    $acesso = require $arquivo;
    return is_array($acesso) && !empty($acesso['senha_hash']) ? $acesso['senha_hash'] : null;
}

/* ---------- Limite de tentativas (por IP) ---------- */

function souzax_arquivo_tentativas(): string
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'desconhecido';
    return sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'souzax_login_' . hash('sha256', $ip . '|' . SOUZAX_RAIZ) . '.json';
}

/** Segundos que ainda faltam de bloqueio (0 = liberado). */
function souzax_bloqueio_restante(): int
{
    $f = souzax_arquivo_tentativas();
    if (!is_file($f)) return 0;
    $d = json_decode((string) @file_get_contents($f), true) ?: [];
    $ate = (int) ($d['bloqueado_ate'] ?? 0);
    return max(0, $ate - time());
}

/* Ler, somar e gravar com o arquivo travado: tentativas em paralelo não se perdem na contagem. */
function souzax_registrar_erro_login(): void
{
    $h = @fopen(souzax_arquivo_tentativas(), 'c+');
    if (!$h) return;
    flock($h, LOCK_EX);
    $d = json_decode((string) stream_get_contents($h), true) ?: [];
    $d['erros'] = (int) ($d['erros'] ?? 0) + 1;
    if ($d['erros'] >= SOUZAX_TENTATIVAS) {
        $d['bloqueado_ate'] = time() + SOUZAX_BLOQUEIO;
        $d['erros'] = 0;
    }
    ftruncate($h, 0);
    rewind($h);
    fwrite($h, json_encode($d));
    fflush($h);
    flock($h, LOCK_UN);
    fclose($h);
}

function souzax_limpar_erros_login(): void
{
    @unlink(souzax_arquivo_tentativas());
}
