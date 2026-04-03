<?php
require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        if (isset($_GET['cliente_id'])) {
            $stmt = $pdo->prepare("SELECT f.*, c.nombre || ' ' || c.apellido as cliente_nombre 
                                  FROM facturas f 
                                  JOIN clientes c ON f.cliente_id = c.id 
                                  WHERE f.cliente_id = ? ORDER BY f.fecha DESC");
            $stmt->execute([$_GET['cliente_id']]);
            echo json_encode($stmt->fetchAll());
        } elseif (isset($_GET['id'])) {
            $stmt = $pdo->prepare("SELECT f.*, c.nombre || ' ' || c.apellido as cliente_nombre 
                                  FROM facturas f 
                                  JOIN clientes c ON f.cliente_id = c.id 
                                  WHERE f.id = ?");
            $stmt->execute([$_GET['id']]);
            $factura = $stmt->fetch();
            
            if ($factura) {
                $stmtDet = $pdo->prepare("SELECT df.*, 
                                        CASE 
                                            WHEN df.tipo_item = 'producto' THEN (SELECT nombre FROM productos WHERE id = df.item_id)
                                            WHEN df.tipo_item = 'servicio' THEN (SELECT nombre FROM servicios WHERE id = df.item_id)
                                        END as item_nombre
                                        FROM detalle_factura df 
                                        WHERE df.factura_id = ?");
                $stmtDet->execute([$_GET['id']]);
                $factura['items'] = $stmtDet->fetchAll();
            }
            
            echo json_encode($factura ?: ["error" => "No encontrado"]);
        } else {
            $stmt = $pdo->query("SELECT f.*, c.nombre || ' ' || c.apellido as cliente_nombre 
                                 FROM facturas f 
                                 JOIN clientes c ON f.cliente_id = c.id 
                                 ORDER BY f.fecha DESC");
            echo json_encode($stmt->fetchAll());
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"), true);
        
        $stmt = $pdo->prepare("INSERT INTO facturas (cliente_id, total, estado, metodo_pago) VALUES (?, ?, ?, ?)");
        $stmt->execute([$data['cliente_id'], $data['total'], $data['estado'], $data['metodo_pago']]);
        $facturaId = $pdo->lastInsertId();
        
        if (isset($data['items']) && is_array($data['items'])) {
            $stmtDet = $pdo->prepare("INSERT INTO detalle_factura (factura_id, tipo_item, item_id, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?, ?)");
            foreach ($data['items'] as $item) {
                $stmtDet->execute([$facturaId, $item['tipo_item'], $item['item_id'], $item['cantidad'], $item['precio_unitario'], $item['subtotal']]);
            }
        }
        
        echo json_encode(["id" => $facturaId, "message" => "Creado correctamente"]);
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $pdo->prepare("UPDATE facturas SET cliente_id = ?, total = ?, estado = ?, metodo_pago = ? WHERE id = ?");
        $stmt->execute([$data['cliente_id'], $data['total'], $data['estado'], $data['metodo_pago'], $data['id']]);
        echo json_encode(["message" => "Actualizado correctamente"]);
        break;

    case 'DELETE':
        $id = $_GET['id'] ?? null;
        if ($id) {
            $stmt = $pdo->prepare("DELETE FROM facturas WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(["message" => "Eliminado correctamente"]);
        }
        break;
}
?>
