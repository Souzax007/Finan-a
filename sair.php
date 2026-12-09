<?php
/*
  SouzaX Finanças — sair (só por POST, com token, para um link de fora não deslogar ninguém)
  Autor: Marcos Souza (SouzaX) · github.com/Souzax007
*/
define('SOUZAX', true);
define('SOUZAX_RAIZ', __DIR__);

require_once SOUZAX_RAIZ . '/includes/seguranca.php';

souzax_cabecalhos_seguros();
souzax_iniciar_sessao();

if ($_SERVER['REQUEST_METHOD'] === 'POST' && souzax_csrf_valido($_POST['csrf'] ?? null)) {
    souzax_encerrar_sessao();
}
header('Location: login.php', true, 303);
exit;
