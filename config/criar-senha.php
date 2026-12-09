<?php
/*
  Cria (ou troca) a senha de entrada da aplicação.
  Uso, no terminal, dentro da pasta Finan-a:   php config/criar-senha.php
  Grava só o hash da senha em config/acesso.php (fora do git).
*/
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

$arquivo = __DIR__ . '/acesso.php';
date_default_timezone_set('America/Sao_Paulo');

function ler_senha(string $pergunta): string
{
    echo $pergunta;
    if (DIRECTORY_SEPARATOR === '/') {
        system('stty -echo');
        $s = trim((string) fgets(STDIN));
        system('stty echo');
        echo "\n";
        return $s;
    }
    // Windows: o terminal não esconde o que é digitado; limpe a tela depois.
    return trim((string) fgets(STDIN));
}

$senha = ler_senha('Nova senha (mínimo 10 caracteres): ');
if (strlen($senha) < 10) {
    fwrite(STDERR, "Senha curta demais. Nada foi gravado.\n");
    exit(1);
}
if (ler_senha('Repita a senha: ') !== $senha) {
    fwrite(STDERR, "As senhas não conferem. Nada foi gravado.\n");
    exit(1);
}

$hash = password_hash($senha, PASSWORD_DEFAULT);
$conteudo = "<?php\n// Hash da senha de entrada. Gerado por config/criar-senha.php em " . date('d/m/Y H:i') . ".\n"
    . "defined('SOUZAX') || exit;\n\nreturn ['senha_hash' => " . var_export($hash, true) . "];\n";

if (file_put_contents($arquivo, $conteudo, LOCK_EX) === false) {
    fwrite(STDERR, "Não consegui gravar $arquivo.\n");
    exit(1);
}
echo "Senha gravada em config/acesso.php (só o hash).\n";
if (DIRECTORY_SEPARATOR !== '/') echo "Dica: rode 'cls' para limpar a senha da tela do terminal.\n";
