<?php
/*
  SouzaX Finanças — entrada
  Autor: Marcos Souza (SouzaX) · github.com/Souzax007
*/
define('SOUZAX', true);
define('SOUZAX_RAIZ', __DIR__);

require_once SOUZAX_RAIZ . '/includes/config.php';
require_once SOUZAX_RAIZ . '/includes/seguranca.php';

souzax_cabecalhos_seguros();
souzax_iniciar_sessao();

if (souzax_logado()) {
    header('Location: index.php', true, 303);
    exit;
}

$hash = souzax_hash_senha();
$erro = '';
$bloqueio = souzax_bloqueio_restante();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!souzax_csrf_valido($_POST['csrf'] ?? null)) {
        $erro = 'A página expirou. Tente de novo.';
    } elseif ($bloqueio > 0) {
        $erro = 'Muitas tentativas. Aguarde ' . ceil($bloqueio / 60) . ' min.';
    } elseif (!$hash) {
        $erro = 'Senha ainda não criada no servidor.';
    } elseif (password_verify((string) ($_POST['senha'] ?? ''), $hash)) {
        souzax_limpar_erros_login();
        session_regenerate_id(true);
        $_SESSION['souzax_usuario'] = 'dono';
        $_SESSION['souzax_visto'] = time();
        unset($_SESSION['souzax_csrf']);
        header('Location: index.php', true, 303);
        exit;
    } else {
        souzax_registrar_erro_login();
        usleep(random_int(300000, 600000)); // atrasa quem tenta adivinhar
        $bloqueio = souzax_bloqueio_restante();
        $erro = $bloqueio > 0 ? 'Muitas tentativas. Aguarde ' . ceil($bloqueio / 60) . ' min.' : 'Senha incorreta.';
    }
}
$e = fn(string $s) => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
?>
<!DOCTYPE html>
<!--
  SouzaX Finanças
  Autor: Marcos Souza (SouzaX) · github.com/Souzax007
  © 2026 SouzaX — todos os direitos reservados.
-->
<html lang="pt-BR" data-theme="dark">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
    <meta name="theme-color" content="#0A0A0A">
    <meta name="robots" content="noindex, nofollow">
    <title>Entrar · <?= $e(SOUZAX_TITULO) ?></title>
    <link rel="icon" href="assets/brand/favicon.ico" sizes="any">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="<?= souzax_asset('css/app.css') ?>">
<?php include SOUZAX_RAIZ . '/includes/layout/tema.php'; ?>
</head>
<body class="souzax-login-page">
    <main class="souzax-login">
        <img class="souzax-login-logo souzax-only-dark" src="assets/brand/souzax-logo-horizontal.svg" alt="SouzaX">
        <img class="souzax-login-logo souzax-only-light" src="assets/brand/souzax-logo-horizontal-light.svg" alt="SouzaX">
        <form class="souzax-card souzax-login-card" method="post" action="login.php" autocomplete="on">
            <h1>Entrar</h1>
            <p class="souzax-muted">Suas finanças com os dados do banco.</p>
            <?php if (!$hash): ?>
                <p class="souzax-login-msg">Crie a senha no servidor com <code>php config/criar-senha.php</code>.</p>
            <?php endif; ?>
            <?php if ($erro): ?>
                <p class="souzax-login-msg" role="alert"><?= $e($erro) ?></p>
            <?php endif; ?>
            <input type="text" name="usuario" value="SouzaX" autocomplete="username" hidden>
            <div class="souzax-field">
                <label for="souzax-senha">Senha</label>
                <input class="souzax-input<?= $erro ? ' souzax-is-error' : '' ?>" type="password" id="souzax-senha" name="senha" autocomplete="current-password" required autofocus <?= $bloqueio > 0 || !$hash ? 'disabled' : '' ?>>
            </div>
            <input type="hidden" name="csrf" value="<?= $e(souzax_csrf()) ?>">
            <button class="souzax-btn souzax-btn-accent souzax-login-btn" type="submit" <?= $bloqueio > 0 || !$hash ? 'disabled' : '' ?>>Entrar</button>
        </form>
        <p class="souzax-login-foot">Desenvolvido por Marcos Souza (SouzaX)</p>
    </main>
</body>
</html>
