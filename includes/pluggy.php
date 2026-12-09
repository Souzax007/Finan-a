<?php
/*
  SouzaX Finanças — leitura dos dados do banco pela Pluggy (MeuPluggy)
  Autor: Marcos Souza (SouzaX) · github.com/Souzax007

  Só leitura: contas, transações e investimentos. O Client Secret fica em
  config/segredos.php e nunca sai do servidor.
*/
defined('SOUZAX') || exit;

const SOUZAX_PLUGGY_HOST  = 'api.pluggy.ai';
const SOUZAX_PLUGGY_CHAVE = 90 * 60;   // a API key vale 2 h; renova antes
const SOUZAX_PLUGGY_PAGS  = 40;        // teto de páginas de transações por conta

final class SouzaxPluggyErro extends RuntimeException {}

final class SouzaxPluggy
{
    private array $cfg;

    public function __construct()
    {
        $arquivo = SOUZAX_RAIZ . '/config/segredos.php';
        if (!is_file($arquivo)) throw new SouzaxPluggyErro('Arquivo config/segredos.php não encontrado.');
        $cfg = (require $arquivo)['pluggy'] ?? null;
        if (!is_array($cfg) || empty($cfg['client_id']) || empty($cfg['client_secret']) || str_contains($cfg['client_secret'], 'COLE_AQUI')) {
            throw new SouzaxPluggyErro('Credenciais da Pluggy não configuradas.');
        }
        $cfg['client_id']     = trim($cfg['client_id']);
        $cfg['client_secret'] = trim($cfg['client_secret']);
        $cfg['items']         = array_map('trim', array_filter((array) ($cfg['items'] ?? []), 'is_string'));
        $this->cfg = $cfg;
    }

    /* ---------- HTTP ---------- */

    /** @return array{0:int,1:string} status e corpo */
    private static function http(string $metodo, string $caminho, array $cabecalhos = [], ?string $corpo = null): array
    {
        $url = 'https://' . SOUZAX_PLUGGY_HOST . $caminho;
        $cabecalhos[] = 'Accept: application/json';
        $cabecalhos[] = 'User-Agent: SouzaX-Financas/1.0';

        if (function_exists('curl_init')) {
            $c = curl_init($url);
            curl_setopt_array($c, [
                CURLOPT_CUSTOMREQUEST  => $metodo,
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_CONNECTTIMEOUT => 10,
                CURLOPT_TIMEOUT        => 30,
                CURLOPT_HTTPHEADER     => $cabecalhos,
                CURLOPT_SSL_VERIFYPEER => true,
                CURLOPT_SSL_VERIFYHOST => 2,
            ]);
            if ($corpo !== null) curl_setopt($c, CURLOPT_POSTFIELDS, $corpo);
            $resp = curl_exec($c);
            $status = (int) curl_getinfo($c, CURLINFO_HTTP_CODE);
            $erro = curl_error($c);
            curl_close($c);
            if ($resp === false) throw new SouzaxPluggyErro('Sem conexão com a Pluggy: ' . $erro);
            return [$status, (string) $resp];
        }

        // Sem cURL: HTTPS direto por socket, com o certificado verificado.
        $ssl = ['verify_peer' => true, 'verify_peer_name' => true, 'peer_name' => SOUZAX_PLUGGY_HOST, 'SNI_enabled' => true];
        $ca = self::arquivo_ca();
        if ($ca) $ssl['cafile'] = $ca;
        $ctx = stream_context_create(['ssl' => $ssl]);
        $s = @stream_socket_client('ssl://' . SOUZAX_PLUGGY_HOST . ':443', $errno, $errstr, 15, STREAM_CLIENT_CONNECT, $ctx);
        if (!$s) throw new SouzaxPluggyErro("Sem conexão com a Pluggy ($errstr).");
        stream_set_timeout($s, 30);
        $req = "$metodo $caminho HTTP/1.0\r\nHost: " . SOUZAX_PLUGGY_HOST . "\r\nConnection: close\r\n";
        foreach ($cabecalhos as $h) $req .= $h . "\r\n";
        if ($corpo !== null) $req .= 'Content-Length: ' . strlen($corpo) . "\r\n";
        $req .= "\r\n" . ($corpo ?? '');
        fwrite($s, $req);
        $resp = stream_get_contents($s);
        $meta = stream_get_meta_data($s);
        fclose($s);
        if ($resp === false || $resp === '' || !empty($meta['timed_out'])) throw new SouzaxPluggyErro('A Pluggy demorou demais para responder.');

        [$cab, $corpoResp] = array_pad(explode("\r\n\r\n", $resp, 2), 2, '');
        preg_match('#^HTTP/\S+\s+(\d{3})#', $cab, $m);
        if (stripos($cab, "transfer-encoding: chunked") !== false) $corpoResp = self::desfazer_chunked($corpoResp);
        return [(int) ($m[1] ?? 0), $corpoResp];
    }

    /** Certificados raiz: usa o do php.ini; se não houver, procura um cacert.pem conhecido. */
    private static function arquivo_ca(): ?string
    {
        if (ini_get('openssl.cafile')) return null; // o PHP já sabe onde estão
        $padrao = openssl_get_cert_locations();
        if (!empty($padrao['default_cert_file']) && is_file($padrao['default_cert_file'])) return null;
        foreach ([SOUZAX_RAIZ . '/config/cacert.pem', ini_get('curl.cainfo') ?: ''] as $f) {
            if ($f && is_file($f)) return $f;
        }
        return null;
    }

    private static function desfazer_chunked(string $s): string
    {
        $out = '';
        while (($p = strpos($s, "\r\n")) !== false) {
            $tam = hexdec(trim(substr($s, 0, $p)));
            if ($tam <= 0) break;
            $out .= substr($s, $p + 2, $tam);
            $s = substr($s, $p + 2 + $tam + 2);
        }
        return $out;
    }

    /* ---------- Autenticação ---------- */

    private function chave(bool $nova = false): string
    {
        $cache = $_SESSION['souzax_pluggy_chave'] ?? null;
        if (!$nova && is_array($cache) && ($cache['ate'] ?? 0) > time()) return $cache['valor'];

        [$st, $corpo] = self::http('POST', '/auth', ['Content-Type: application/json'], json_encode([
            'clientId' => $this->cfg['client_id'], 'clientSecret' => $this->cfg['client_secret'],
        ]));
        $j = json_decode($corpo, true);
        if ($st !== 200 || empty($j['apiKey'])) {
            throw new SouzaxPluggyErro($st === 401 || $st === 403 ? 'A Pluggy recusou as credenciais. Confira o config/segredos.php.' : "Falha ao autenticar na Pluggy (HTTP $st).");
        }
        $_SESSION['souzax_pluggy_chave'] = ['valor' => $j['apiKey'], 'ate' => time() + SOUZAX_PLUGGY_CHAVE];
        return $j['apiKey'];
    }

    private function get(string $caminho): array
    {
        [$st, $corpo] = self::http('GET', $caminho, ['X-API-KEY: ' . $this->chave()]);
        if ($st === 401) [$st, $corpo] = self::http('GET', $caminho, ['X-API-KEY: ' . $this->chave(true)]);
        $j = json_decode($corpo, true);
        if ($st !== 200 || !is_array($j)) {
            error_log("SouzaX Pluggy: GET " . preg_replace('/[0-9a-f-]{36}/i', '<id>', $caminho) . " -> HTTP $st");
            throw new SouzaxPluggyErro("A Pluggy respondeu com erro (HTTP $st).");
        }
        return $j;
    }

    /* ---------- Leitura ---------- */

    public function tudo(): array
    {
        $out = ['itens' => [], 'contas' => [], 'transacoes' => [], 'investimentos' => [], 'emprestimos' => [], 'parcelasFuturas' => [], 'saldoMensal' => []];
        $saldoHoje = 0.0;
        $movimento = []; // 'AAAA-MM' => soma de tudo que entrou/saiu da conta (inclusive fatura e Pix entre contas próprias)
        foreach ($this->cfg['items'] as $banco => $itemId) {
            if (!preg_match('/^[0-9a-f-]{36}$/i', $itemId)) continue;
            $banco = is_string($banco) ? $banco : 'Banco';
            $item = $this->get('/items/' . $itemId);
            $out['itens'][] = [
                'banco'           => $banco,
                'status'          => (string) ($item['status'] ?? ''),
                'atualizadoEm'    => $item['lastUpdatedAt'] ?? null,
                'consentimentoAte'=> $item['consentExpiresAt'] ?? null,
                'erro'            => $item['error']['message'] ?? null,
            ];

            $contas = $this->get('/accounts?itemId=' . rawurlencode($itemId))['results'] ?? [];
            foreach ($contas as $c) {
                $cartao = ($c['type'] ?? '') === 'CREDIT';
                $conta = [
                    'banco'      => $banco,
                    'tipo'       => $cartao ? 'cartao' : 'conta',
                    'nome'       => $cartao ? 'Cartão ' . ($c['name'] ?? '') : 'Conta corrente',
                    'final'      => substr(preg_replace('/\D/', '', (string) ($c['number'] ?? '')), -4),
                    'saldo'      => (float) ($c['balance'] ?? 0),
                    'limite'     => isset($c['creditData']['creditLimit']) ? (float) $c['creditData']['creditLimit'] : null,
                    'disponivel' => isset($c['creditData']['availableCreditLimit']) ? (float) $c['creditData']['availableCreditLimit'] : null,
                    'guardado'   => (float) ($c['bankData']['automaticallyInvestedBalance'] ?? 0),
                ];
                if (!$cartao) $saldoHoje += (float) ($c['balance'] ?? 0);
                $brutas = $this->transacoes($c['id']);
                if ($cartao) {
                    $conta['fatura'] = $this->faturas($c, $brutas);
                    array_push($out['parcelasFuturas'], ...self::parcelas_futuras($brutas, $banco, $conta['fatura']));
                }
                $out['contas'][] = $conta;
                foreach ($brutas as $t) {
                    if (!$cartao && ($d = self::data_local($t['date'] ?? null))) {
                        $mes = substr($d, 0, 7);
                        $movimento[$mes] = ($movimento[$mes] ?? 0) + (float) ($t['amount'] ?? 0); // débito já vem negativo
                    }
                    $n = self::converter_transacao($t, $cartao, $banco);
                    if ($n) $out['transacoes'][] = $n;
                }
                // automaticallyInvestedBalance não vira investimento: no Nubank é o próprio saldo da conta rendendo
            }

            foreach ($this->get('/investments?itemId=' . rawurlencode($itemId) . '&pageSize=500')['results'] ?? [] as $i) {
                $n = self::converter_investimento($i, $banco);
                if ($n) $out['investimentos'][] = $n;
            }

            // empréstimos e financiamentos (produto LOANS do Open Finance); sem o produto, segue sem eles
            try {
                foreach ($this->get('/loans?itemId=' . rawurlencode($itemId))['results'] ?? [] as $l) {
                    $out['emprestimos'][] = self::converter_emprestimo($l, $banco);
                }
            } catch (SouzaxPluggyErro) { /* banco sem empréstimos no consentimento */ }
        }
        $out['saldoMensal'] = self::saldo_mensal($saldoHoje, $movimento);
        return $out;
    }

    /**
     * Saldo da conta no fim de cada mês, voltando a partir do saldo de hoje:
     * saldo no fim do mês anterior = saldo no fim do mês − o que entrou/saiu no mês.
     * Compras no cartão não mexem na conta; só o pagamento da fatura.
     */
    private static function saldo_mensal(float $hoje, array $movimento): array
    {
        if (!$movimento) return [];
        $atual = (new DateTimeImmutable('now', new DateTimeZone('America/Sao_Paulo')))->format('Y-m');
        $primeiro = min(array_keys($movimento));
        $saldos = [];
        $saldo = $hoje;
        for ($m = new DateTimeImmutable($atual . '-01'); $m->format('Y-m') >= $primeiro; $m = $m->modify('-1 month')) {
            $k = $m->format('Y-m');
            $saldos[$k] = round($saldo, 2);
            $saldo -= $movimento[$k] ?? 0;
        }
        ksort($saldos);
        return $saldos;
    }

    /**
     * Fatura aberta (compras desde o último fechamento) e as últimas faturas fechadas.
     * As fechadas vêm de /bills; a aberta é somada a partir das compras do cartão.
     */
    private function faturas(array $cartao, array $brutas): array
    {
        $bills = $this->get('/bills?accountId=' . rawurlencode($cartao['id']) . '&pageSize=24')['results'] ?? [];
        usort($bills, fn($a, $b) => strcmp((string) ($b['dueDate'] ?? ''), (string) ($a['dueDate'] ?? '')));
        $fechadas = [];
        foreach (array_slice($bills, 0, 6) as $b) {
            $total = (float) ($b['totalAmount'] ?? 0);
            $pago = 0.0;
            foreach ((array) ($b['payments'] ?? []) as $p) $pago += (float) ($p['amount'] ?? 0);
            $fechadas[] = [
                'vencimento' => self::data_pura($b['dueDate'] ?? null),
                'fechamento' => self::data_pura($b['billClosingDate'] ?? null),
                'total'      => round($total, 2),
                'minimo'     => isset($b['minimumPaymentAmount']) ? round((float) $b['minimumPaymentAmount'], 2) : null,
                'pago'       => round($pago, 2),
                'quitada'    => $total <= 0 || $pago >= $total - 0.01,
            ];
        }

        // fatura aberta: do dia seguinte ao último fechamento até o próximo (1 mês depois)
        $ultimo = $fechadas[0]['fechamento'] ?? null;
        $proximo = $ultimo ? (new DateTimeImmutable($ultimo))->modify('+1 month')->format('Y-m-d') : null;
        $aberta = 0.0; $compras = 0;
        if ($ultimo) {
            foreach ($brutas as $t) {
                $d = self::data_local($t['date'] ?? null);
                if (!$d || $d <= $ultimo || $d > $proximo) continue;
                // o limite convertido em saldo não é gasto, mas é cobrado na fatura: entra na soma
                $limite = (bool) preg_match('/limite convertido em saldo/i', (string) ($t['description'] ?? ''));
                if (!$limite && (in_array(strtolower((string) ($t['category'] ?? '')), self::IGNORAR, true) || self::nao_e_consumo($t))) continue;
                $v = abs((float) ($t['amount'] ?? 0));
                if (($t['type'] ?? '') === 'CREDIT') $aberta -= $v; else { $aberta += $v; $compras++; }
            }
        }
        $cd = $cartao['creditData'] ?? [];
        return [
            'aberta'          => round($aberta, 2),
            'comprasAbertas'  => $compras,
            'desde'           => $ultimo,
            'fechaEm'         => $proximo,
            'venceEm'         => self::data_pura($cd['balanceDueDate'] ?? null),
            'minimo'          => isset($cd['minimumPayment']) ? round((float) $cd['minimumPayment'], 2) : null,
            'fechadas'        => $fechadas,
        ];
    }

    private function transacoes(string $contaId): array
    {
        $todas = [];
        $caminho = '/v2/transactions?accountId=' . rawurlencode($contaId);
        for ($pag = 0; $caminho && $pag < SOUZAX_PLUGGY_PAGS; $pag++) {
            $r = $this->get($caminho);
            array_push($todas, ...($r['results'] ?? []));
            // a próxima página vem em "next", que é anexado ao endereço
            $next = $r['next'] ?? null;
            $caminho = (is_string($next) && $next !== '') ? '/v2/transactions?' . ltrim($next, '?') : null;
            if ($caminho && !str_contains($caminho, 'accountId=')) $caminho .= '&accountId=' . rawurlencode($contaId);
        }
        return $todas;
    }

    /* ---------- Conversão para o formato da aplicação ---------- */

    /** Movimentos que não são ganho nem gasto de verdade (entre contas próprias, fatura, aplicação). */
    private const IGNORAR = ['same person transfer', 'transfer - internal', 'credit card payment', 'investments', 'automatic investment'];

    private const CATEGORIAS = [
        'transferencias' => ['transfers', 'transfer - pix', 'transfer - ted', 'transfer - doc', 'transfer - bank slip', 'transfer - cash', 'transfer - foreign exchange'],
        'compras'     => ['shopping', 'clothing', 'electronics', 'department stores', 'online shopping', 'pet supplies and vet', 'kids and toys'],
        'servicos'    => ['services', 'cleaning', 'laundry', 'legal obligations', 'insurance', 'donations'],
        'taxas'       => ['tax on financial operations', 'taxes', 'bank fees', 'interests charged', 'late payment and overdraft costs', 'account fees', 'credit card fees'],
        'emprestimos' => ['loans and financing', 'loans', 'financing', 'mortgage'],
        'alimentacao' => ['groceries', 'eating out', 'food delivery', 'food and drinks', 'restaurants', 'supermarket', 'bakery', 'coffee'],
        'transporte'  => ['public transportation', 'taxi and ride-hailing', 'transportation', 'gas stations', 'automotive', 'parking', 'tolls', 'vehicle'],
        'moradia'     => ['housing', 'rent', 'utilities', 'electricity', 'water', 'gas', 'telecommunications', 'internet', 'houseware', 'condominium'],
        'lazer'       => ['leisure', 'travel', 'tickets', 'gaming', 'digital services', 'entertainment', 'streaming', 'music', 'video', 'lodging', 'airport and airlines'],
        'saude'       => ['pharmacy', 'hospital clinics and labs', 'health', 'healthcare', 'dentist', 'gyms and fitness centers', 'wellness and fitness', 'health insurance'],
        'educacao'    => ['university', 'education', 'school', 'bookstore', 'office supplies', 'courses'],
        'salario'     => ['salary', 'wages'],
    ];

    private static function categoria(?string $nome, string $tipo): string
    {
        $n = strtolower(trim((string) $nome));
        foreach (self::CATEGORIAS as $nossa => $deles) {
            if (in_array($n, $deles, true)) {
                if ($nossa === 'salario' && $tipo !== 'income') return 'outros';
                return $nossa;
            }
        }
        return 'outros';
    }

    /** Datas "só dia" (vencimento, fechamento) vêm como meia-noite UTC: não converter fuso. */
    private static function data_pura(?string $iso): ?string
    {
        return ($iso && preg_match('/^\d{4}-\d{2}-\d{2}/', $iso)) ? substr($iso, 0, 10) : null;
    }

    private static function data_local(?string $iso): ?string
    {
        if (!$iso) return null;
        try {
            return (new DateTimeImmutable($iso))->setTimezone(new DateTimeZone('America/Sao_Paulo'))->format('Y-m-d');
        } catch (Exception) {
            return null;
        }
    }

    private static function converter_transacao(array $t, bool $cartao, string $banco): ?array
    {
        $cat = strtolower(trim((string) ($t['category'] ?? '')));
        if (in_array($cat, self::IGNORAR, true)) return null;
        if (self::para_mesma_pessoa($t)) return null; // Pix/TED entre contas do próprio CPF não é ganho nem gasto
        if (self::nao_e_consumo($t)) return null;
        $data = self::data_local($t['date'] ?? null);
        $valor = abs((float) ($t['amount'] ?? 0));
        if (!$data || $valor <= 0) return null;

        // Conta: crédito entra, débito sai. Cartão: débito é compra; crédito é estorno ou devolução.
        $tipo = ($t['type'] ?? '') === 'CREDIT' ? 'income' : 'expense';
        // dinheiro de empréstimo entrando é dívida, não ganho
        if ($tipo === 'income' && !$cartao && preg_match('/loan|financing|empr[eé]stimo/u', $cat . ' ' . strtolower((string) ($t['description'] ?? '')))) return null;
        $meta = $t['creditCardMetadata'] ?? [];
        $parcela = (!empty($meta['totalInstallments']) && $meta['totalInstallments'] > 1)
            ? ((int) ($meta['installmentNumber'] ?? 0)) . '/' . ((int) $meta['totalInstallments']) : null;

        return [
            'id'          => 'b:' . ($t['id'] ?? bin2hex(random_bytes(8))),
            'bank'        => true,
            'banco'       => $banco,
            'conta'       => $cartao ? 'Cartão' : 'Conta',
            'type'        => $tipo,
            'date'        => $data,
            'description' => mb_substr_compat(self::descricao((string) ($t['description'] ?? '')), 120),
            'category'    => self::categoria($t['category'] ?? null, $tipo),
            'amount'      => round($valor, 2),
            'parcela'     => $parcela,
            'destino'     => mb_substr_compat(self::destino($t), 80),
            'pendente'    => ($t['status'] ?? '') === 'PENDING',
        ];
    }

    /**
     * Movimentos que não são consumo, mesmo quando a Pluggy não os marca como "credit card payment".
     */
    private static function nao_e_consumo(array $t): bool
    {
        $texto = strtolower(($t['description'] ?? '') . ' ' . ($t['merchant']['name'] ?? '') . ' ' . ($t['descriptionRaw'] ?? ''));
        // pagar a fatura: as compras já contam no cartão
        // "limite convertido em saldo": o Nubank passa limite do cartão para a conta; o gasto real vem depois, na conta
        return (bool) preg_match('/pagamento (de|da) fatura|pagto fatura|pag fatura|limite convertido em saldo/u', $texto);
    }

    /** Pagador e recebedor com o mesmo CPF/CNPJ: dinheiro mudando de conta, não gasto. */
    private static function para_mesma_pessoa(array $t): bool
    {
        $pd = $t['paymentData'] ?? null;
        if (!is_array($pd)) return false;
        $de   = preg_replace('/\D/', '', (string) ($pd['payer']['documentNumber']['value'] ?? ''));
        $para = preg_replace('/\D/', '', (string) ($pd['receiver']['documentNumber']['value'] ?? ''));
        return strlen($de) >= 11 && $de === $para;
    }

    /** Para quem foi (ou de quem veio) o dinheiro: estabelecimento, recebedor do Pix ou o texto da descrição. */
    private static function destino(array $t): string
    {
        $m = $t['merchant'] ?? null;
        if (is_array($m)) {
            foreach (['name', 'businessName'] as $k) if (!empty($m[$k])) return self::nome_bonito((string) $m[$k]);
        }
        $pd = $t['paymentData'] ?? null;
        $lado = ($t['type'] ?? '') === 'CREDIT' ? 'payer' : 'receiver';
        if (is_array($pd) && !empty($pd[$lado]['name'])) return self::nome_bonito((string) $pd[$lado]['name']);
        $d = (string) ($t['description'] ?? '');
        if (str_contains($d, '|')) $d = substr($d, strrpos($d, '|') + 1);
        $d = preg_replace('/\s*(\d{1,2}\/\d{1,2}|parcela \d+.*)$/iu', '', $d);
        return self::nome_bonito($d !== '' ? $d : 'Sem nome');
    }

    /** "THE GARDEN COMERCIO DE CAFE LTDA" → "The Garden Comercio De Cafe" */
    private static function nome_bonito(string $s): string
    {
        $s = trim(preg_replace('/\s+/u', ' ', $s));
        $s = preg_replace('/\s+(LTDA|ME|EPP|EIRELI|S\.?A\.?|S\/A)\.?$/iu', '', $s);
        if (function_exists('mb_convert_case') && $s === mb_strtoupper($s, 'UTF-8')) $s = mb_convert_case(mb_strtolower($s, 'UTF-8'), MB_CASE_TITLE, 'UTF-8');
        return $s;
    }

    /** "Transferência enviada pelo Pix|FULANO" → "Pix enviado · FULANO" */
    private static function descricao(string $d): string
    {
        $d = trim(preg_replace('/\s+/u', ' ', $d));
        if ($d === '') return 'Sem descrição';
        $trocas = [
            '/^Transfer[êe]ncia enviada pelo Pix\s*\|\s*/iu'  => 'Pix enviado · ',
            '/^Transfer[êe]ncia recebida pelo Pix\s*\|\s*/iu' => 'Pix recebido · ',
            '/^Transfer[êe]ncia enviada\s*\|\s*/iu'           => 'Transferência enviada · ',
            '/^Transfer[êe]ncia recebida\s*\|\s*/iu'          => 'Transferência recebida · ',
            '/^Compra no d[ée]bito\s*\|\s*/iu'                => 'Débito · ',
        ];
        $d = preg_replace(array_keys($trocas), array_values($trocas), $d, 1);
        return str_replace('|', ' · ', $d);
    }

    /**
     * Parcelas do cartão ainda não pagas: as que estão na fatura aberta (depois do último fechamento)
     * e as que vão para as próximas. Entram todas, mesmo as que não contam como gasto
     * (limite convertido em saldo), porque são valores cobrados na fatura.
     * "vence" é o vencimento da fatura em que cada parcela cai.
     */
    private static function parcelas_futuras(array $brutas, string $banco, array $fatura): array
    {
        $hoje = (new DateTimeImmutable('now', new DateTimeZone('America/Sao_Paulo')))->format('Y-m-d');
        $desde = $fatura['desde'] ?? null;
        $fecha = $fatura['fechaEm'] ?? null;
        $ult = $fatura['fechadas'][0] ?? null;
        // dias entre fechamento e vencimento (no Nubank, 7)
        $prazo = ($ult && $ult['fechamento'] && $ult['vencimento'])
            ? (int) (new DateTimeImmutable($ult['fechamento']))->diff(new DateTimeImmutable($ult['vencimento']))->days : 7;
        $out = [];
        foreach ($brutas as $t) {
            $m = $t['creditCardMetadata'] ?? [];
            $d = self::data_local($t['date'] ?? null);
            if (empty($m['totalInstallments']) || $m['totalInstallments'] < 2 || !$d || ($t['type'] ?? '') === 'CREDIT') continue;
            if ($desde ? $d <= $desde : $d <= $hoje) continue; // já foi numa fatura fechada
            $vence = null;
            if ($fecha) {
                $f = new DateTimeImmutable($fecha);
                for ($i = 0; $i < 48 && $d > $f->format('Y-m-d'); $i++) $f = $f->modify('+1 month');
                $vence = $f->modify("+$prazo days")->format('Y-m-d');
            }
            $out[] = [
                'banco'     => $banco,
                'date'      => $d,
                'vence'     => $vence,
                'atual'     => $fecha !== null && $d <= $fecha,
                'descricao' => mb_substr_compat(self::nome_parcela($t), 80),
                'parcela'   => ((int) ($m['installmentNumber'] ?? 0)) . '/' . ((int) $m['totalInstallments']),
                'valor'     => round(abs((float) ($t['amount'] ?? 0)), 2),
            ];
        }
        return $out;
    }

    private static function nome_parcela(array $t): string
    {
        if (preg_match('/limite convertido em saldo/i', (string) ($t['description'] ?? ''))) return 'Limite do cartão passado para a conta';
        return self::destino($t) ?: self::descricao((string) ($t['description'] ?? ''));
    }

    /**
     * Empréstimo: quanto falta, parcela, parcelas restantes e a taxa ao mês.
     * A taxa efetiva vem ao ano em fração (1,36 = 136% a.a.); ao mês = (1 + a)^(1/12) − 1.
     */
    private static function converter_emprestimo(array $l, string $banco): array
    {
        $anual = null;
        foreach ((array) ($l['interestRates'] ?? []) as $r) {
            $v = $r['preFixedRate'] ?? null;
            if (!is_numeric($v)) continue;
            if (($r['taxType'] ?? '') === 'EFFECTIVE' || $anual === null) $anual = (float) $v;
        }
        if ($anual === null && is_numeric($l['CET'] ?? null)) $anual = (float) $l['CET'];
        $p = $l['installments'] ?? [];
        return [
            'banco'        => $banco,
            'nome'         => mb_substr_compat((string) ($l['productName'] ?? 'Empréstimo'), 60),
            'contratado'   => round((float) ($l['contractAmount'] ?? 0), 2),
            'contratadoEm' => self::data_pura($l['contractDate'] ?? null),
            'terminaEm'    => self::data_pura($l['dueDate'] ?? null),
            'restante'     => round((float) ($l['totalRemainingAmount'] ?? 0), 2),
            'parcela'      => isset($l['nextInstallmentAmount']) ? round((float) $l['nextInstallmentAmount'], 2) : null,
            'parcelasRestantes' => (int) ($p['contractRemainingNumber'] ?? 0),
            'parcelasPagas'     => (int) ($p['paidInstallments'] ?? 0),
            'parcelasTotal'     => (int) ($p['totalNumberOfInstallments'] ?? 0),
            'atrasadas'         => (int) ($p['pastDueInstallments'] ?? 0),
            'taxaMes'      => $anual !== null ? round((pow(1 + $anual, 1 / 12) - 1) * 100, 2) : null,
        ];
    }

    private static function converter_investimento(array $i, string $banco): ?array
    {
        $saldo = (float) ($i['balance'] ?? 0);
        if (($i['status'] ?? '') === 'TOTAL_WITHDRAWAL' || $saldo <= 0) return null; // já resgatado
        $tipo = match ($i['type'] ?? '') {
            'FIXED_INCOME'        => 'renda-fixa',
            'EQUITY', 'ETF'       => 'renda-variavel',
            'MUTUAL_FUND'         => 'fundos',
            default               => 'outros',
        };
        $aplicado = (float) ($i['amountOriginal'] ?? 0) ?: (float) ($i['amount'] ?? 0) ?: $saldo;
        return [
            'id'            => 'b:' . ($i['id'] ?? bin2hex(random_bytes(8))),
            'bank'          => true,
            'banco'         => $banco,
            'name'          => mb_substr_compat(trim((string) ($i['name'] ?? 'Investimento')), 120),
            'type'          => $tipo,
            'date'          => self::data_local($i['purchaseDate'] ?? $i['issueDate'] ?? $i['date'] ?? null) ?? date('Y-m-d'),
            'initialAmount' => round($aplicado, 2),
            'currentAmount' => round($saldo, 2),
        ];
    }
}

/** Corta texto UTF-8 sem depender da extensão mbstring. */
function mb_substr_compat(string $s, int $max): string
{
    if (function_exists('mb_substr')) return mb_substr($s, 0, $max, 'UTF-8');
    return preg_match('/^.{0,' . $max . '}/us', $s, $m) ? $m[0] : substr($s, 0, $max);
}
