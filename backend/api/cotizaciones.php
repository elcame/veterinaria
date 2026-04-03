<?php
require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        if (isset($_GET['cliente_id'])) {
            $stmt = $pdo->prepare("SELECT c.*, cl.nombre || ' ' || cl.apellido as cliente_nombre 
                                  FROM cotizaciones c 
                                  JOIN clientes cl ON c.cliente_id = cl.id 
                                  WHERE c.cliente_id = ? ORDER BY c.fecha DESC");
            $stmt->execute([$_GET['cliente_id']]);
            echo json_encode($stmt->fetchAll());
        } elseif (isset($_GET['id'])) {
            $stmt = $pdo->prepare("SELECT c.*, cl.nombre || ' ' || cl.apellido as cliente_nombre 
                                  FROM cotizaciones c 
                                  JOIN clientes cl ON c.cliente_id = cl.id 
                                  WHERE c.id = ?");
            $stmt->execute([$_GET['id']]);
            $cotizacion = $stmt->fetch();
            
            if ($cotizacion) {
                $stmtDet = $pdo->prepare("SELECT dc.*, 
                                        CASE 
                                            WHEN dc.tipo_item = 'producto' THEN (SELECT nombre FROM productos WHERE id = dc.item_id)
                                            WHEN dc.tipo_item = 'servicio' THEN (SELECT nombre FROM servicios WHERE id = dc.item_id)
                                        END as item_nombre
                                        FROM detalle_cotizacion dc 
                                        WHERE dc.cotizacion_id = ?");
                $stmtDet->execute([$_GET['id']]);
                $cotizacion['items'] = $stmtDet->fetchAll();
            }
            
            echo json_encode($cotizacion ?: ["error" => "No encontrado"]);
        } else {
            $stmt = $pdo->query("SELECT c.*, cl.nombre || ' ' || cl.apellido as cliente_nombre 
                                 FROM cotizaciones c 
                                 JOIN clientes cl ON c.cliente_id = cl.id 
                                 ORDER BY c.fecha DESC");
            echo json_encode($stmt->fetchAll());
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"), true);
        
        $stmt = $pdo->prepare("INSERT INTO cotizaciones (cliente_id, total, estado, notas) VALUES (?, ?, ?, ?)");
        $stmt->execute([$data['cliente_id'], $data['total'], $data['estado'] ?? 'borrador', $data['notas']]);
        $cotizacionId = $pdo->lastInsertId();
        
        if (isset($data['items']) && is_array($data['items'])) {
            $stmtDet = $pdo->prepare("INSERT INTO detalle_cotizacion (cotizacion_id, tipo_item, item_id, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?, ?)");
            foreach ($data['items'] as $item) {
                $stmtDet->execute([$cotizacionId, $item['tipo_item'], $item['item_id'], $item['cantidad'], $item['precio_unitario'], $item['subtotal']]);
            }
        }
        
        echo json_encode(["id" => $cotizacionId, "message" => "Cotización creada correctamente"]);
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $pdo->prepare("UPDATE cotizaciones SET cliente_id = ?, total = ?, estado = ?, notas = ? WHERE id = ?");
        $stmt->execute([$data['cliente_id'], $data['total'], $data['estado'], $data['notas'], $data['id']]);
        echo json_encode(["message" => "Cotización actualizada correctamente"]);
        break;

    case 'DELETE':
        $id = $_GET['id'] ?? null;
        if ($id) {
            $stmt = $pdo->prepare("DELETE FROM cotizaciones WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(["message" => "Cotización eliminada correctamente"]);
        }
        break;
}
?>
