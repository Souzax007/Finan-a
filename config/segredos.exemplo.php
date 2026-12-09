<?php
/*
  Modelo do arquivo de segredos.
  1. Copie este arquivo para config/segredos.php (esse nome está no .gitignore e não sobe para o GitHub).
  2. Cole as credenciais do dashboard.pluggy.ai → Aplicações → sua aplicação.
  3. Nunca envie o Client Secret por chat, e-mail ou WhatsApp.
*/
defined('SOUZAX') || exit;

return [
    'pluggy' => [
        'client_id'     => 'COLE_AQUI_O_CLIENT_ID',
        'client_secret' => 'COLE_AQUI_O_CLIENT_SECRET',
        // um itemId por banco conectado no MeuPluggy (ou o item de teste da sandbox)
        'items'         => [
            // 'Nubank' => '00000000-0000-0000-0000-000000000000',
        ],
    ],
    // MySQL (docs/banco-de-dados.sql). Valores de exemplo: troque pelos do seu servidor.
    'banco_dados' => [
        'host'    => '127.0.0.1',
        'porta'   => 3306,
        'usuario' => 'souzax_app',
        'senha'   => 'TROQUE_POR_UMA_SENHA_FORTE',
        'nome'    => 'souzax_financas',
    ],
];
