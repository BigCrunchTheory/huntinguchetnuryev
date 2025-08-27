<?php
header('Content-Type: application/json; charset=utf-8');
$dataFile = __DIR__ . '/data.json';
$action = $_GET['action'] ?? ($_POST['action'] ?? null);
$entity = $_GET['entity'] ?? ($_POST['entity'] ?? null);

function readData($file) {
    if (!file_exists($file)) return ['deals'=>[], 'contacts'=>[]];
    $json = file_get_contents($file);
    $d = json_decode($json, true);
    if (!is_array($d)) return ['deals'=>[], 'contacts'=>[]];
    return $d;
}

function writeData($file, $data) {
    $tmp = $file . '.tmp';
    $f = fopen($tmp, 'w');
    if ($f === false) return false;
    fwrite($f, json_encode($data, JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT));
    fflush($f);
    fclose($f);
    return rename($tmp, $file);
}

if (!$action) {
    echo json_encode(['error' => 'no action']);
    exit;
}

$data = readData($dataFile);

if ($action === 'list') {
    if (!in_array($entity, ['deals','contacts'])) { echo json_encode(['error'=>'bad entity']); exit; }
    echo json_encode(array_values($data[$entity] ?? []));
    exit;
}

if ($action === 'get') {
    $id = intval($_GET['id'] ?? 0);
    foreach ($data[$entity] ?? [] as $item) {
        if (intval($item['id']) === $id) { echo json_encode($item); exit; }
    }
    echo json_encode(null);
    exit;
}

if ($action === 'save') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input || !isset($input['entity']) || !isset($input['item'])) {
        echo json_encode(['error'=>'bad input']); exit;
    }
    $entity = $input['entity'];
    $item = $input['item'];
    if (!in_array($entity, ['deals','contacts'])) { echo json_encode(['error'=>'bad entity']); exit; }

    // validate required fields
    if ($entity === 'deals' && empty(trim($item['name'] ?? ''))) {
        echo json_encode(['error'=>'Наименование обязателен']); exit;
    }
    if ($entity === 'contacts' && empty(trim($item['first'] ?? ''))) {
        echo json_encode(['error'=>'Имя обязателен']); exit;
    }

    // assign id when creating
    if (empty($item['id'])) {
        $max = 0; foreach ($data[$entity] as $it) $max = max($max, intval($it['id']));
        $item['id'] = $max + 1;
        $data[$entity][] = $item;
    } else {
        $found = false;
        foreach ($data[$entity] as &$it) {
            if (intval($it['id']) === intval($item['id'])) { $it = array_merge($it, $item); $found = true; break; }
        }
        unset($it);
        if (!$found) { $data[$entity][] = $item; }
    }

        // Синхронизация обратных связей: при сохранении сделки обновляем у контактов поле "deals",
        // при сохранении контакта обновляем у сделок поле "contacts".
        if ($entity === 'deals') {
            $dealId = intval($item['id']);
            $dealContacts = array_map('intval', $item['contacts'] ?? []);
            foreach ($data['contacts'] as &$c) {
                $cId = intval($c['id'] ?? 0);
                $cDeals = array_map('intval', $c['deals'] ?? []);
                if (in_array($cId, $dealContacts, true)) {
                    // добавить связь, если её нет
                    if (!in_array($dealId, $cDeals, true)) $cDeals[] = $dealId;
                } else {
                    // удалить связь, если она есть
                    $cDeals = array_values(array_filter($cDeals, function($v) use ($dealId){ return intval($v) !== $dealId; }));
                }
                $c['deals'] = array_values(array_unique($cDeals));
            }
            unset($c);
        } elseif ($entity === 'contacts') {
            $contactId = intval($item['id']);
            $contactDeals = array_map('intval', $item['deals'] ?? []);
            foreach ($data['deals'] as &$d) {
                $dId = intval($d['id'] ?? 0);
                $dContacts = array_map('intval', $d['contacts'] ?? []);
                if (in_array($dId, $contactDeals, true)) {
                    if (!in_array($contactId, $dContacts, true)) $dContacts[] = $contactId;
                } else {
                    $dContacts = array_values(array_filter($dContacts, function($v) use ($contactId){ return intval($v) !== $contactId; }));
                }
                $d['contacts'] = array_values(array_unique($dContacts));
            }
            unset($d);
        }

        if (!writeData($dataFile, $data)) {
        echo json_encode(['error'=>'Не удалось сохранить файл']); exit;
    }
    echo json_encode(['ok'=>true,'item'=>$item]);
    exit;
}

if ($action === 'delete') {
    $id = intval($_GET['id'] ?? 0);
    if (!$id) { echo json_encode(['error'=>'no id']); exit; }
    $new = [];
    $found = false;
    foreach ($data[$entity] ?? [] as $it) {
        if (intval($it['id']) === $id) { $found = true; continue; }
        $new[] = $it;
    }
    $data[$entity] = $new;
    if (!writeData($dataFile, $data)) { echo json_encode(['error'=>'Не удалось сохранить']); exit; }
    echo json_encode(['ok'=>true]);
    exit;
}

echo json_encode(['error'=>'unknown action']);

?>
