<?php
/*
  SouzaX Finanças — configuração comum às páginas
  Autor: Marcos Souza (SouzaX) · github.com/Souzax007
*/
defined('SOUZAX') || exit;

const SOUZAX_TITULO = 'Finanças · SouzaX';

/**
 * Caminho de um arquivo de assets/ com a data de alteração no fim,
 * para o navegador buscar a versão nova sempre que o arquivo mudar.
 */
function souzax_asset(string $caminho): string
{
    $arquivo = SOUZAX_RAIZ . '/assets/' . $caminho;
    $versao  = is_file($arquivo) ? filemtime($arquivo) : 0;
    return htmlspecialchars('assets/' . $caminho . '?v=' . $versao, ENT_QUOTES, 'UTF-8');
}
