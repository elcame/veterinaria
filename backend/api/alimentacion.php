<?php
require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        if (isset($_GET['mascota_id'])) {
            $stmt = $pdo->prepare("SELECT a.*, m.nombre as mascota_nombre, p.nombre as producto_nombre, p.peso_kg 
                                  FROM alimentacion a 
                                  JOIN mascotas m ON a.mascota_id = m.id 
                                  JOIN productos p ON a.producto_id = p.id 
                                  WHERE a.mascota_id = ? ORDER BY a.created_at DESC");
            $stmt->execute([$_GET['mascota_id']]);
            echo json_encode($stmt->fetchAll());
        } elseif (isset($_GET['alertas'])) {
            $stmt = $pdo->query("SELECT a.*, m.nombre as mascota_nombre, p.nombre as producto_nombre, p.peso_kg,
                                julianday(a.fecha_estimada_fin) - julianday('now') as dias_restantes
                                FROM alimentacion a 
                                JOIN mascotas m ON a.mascota_id = m.id 
                                JOIN productos p ON a.producto_id = p.id 
                                WHERE a.fecha_estimada_fin <= date('now', '+' || a.alerta_dias_previos || ' days')
                                ORDER BY a.fecha_estimada_fin");
            echo json_encode($stmt->fetchAll());
        } elseif (isset($_GET['id'])) {
            $stmt = $pdo->prepare("SELECT a.*, m.nombre as mascota_nombre, p.nombre as producto_nombre, p.peso_kg 
                                  FROM alimentacion a 
                                  JOIN mascotas m ON a.mascota_id = m.id 
                                  JOIN productos p ON a.producto_id = p.id 
                                  WHERE a.id = ?");
            $stmt->execute([$_GET['id']]);
            echo json_encode($stmt->fetch() ?: ["error" => "No encontrado"]);
        } else {
            $stmt = $pdo->query("SELECT a.*, m.nombre as mascota_nombre, p.nombre as producto_nombre, p.peso_kg 
                                 FROM alimentacion a 
                                 JOIN mascotas m ON a.mascota_id = m.id 
                                 JOIN productos p ON a.producto_id = p.id 
                                 ORDER BY a.created_at DESC");
            echo json_encode($stmt->fetchAll());
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"), true);
        
        $stmtProd = $pdo->prepare("SELECT peso_kg FROM productos WHERE id = ?");
        $stmtProd->execute([$data['producto_id']]);
        $producto = $stmtProd->fetch();
        
        if ($producto && $producto['peso_kg'] && $data['cantidad_diaria_gramos'] > 0) {
            $pesoGramos = $producto['peso_kg'] * 1000;
            $diasDuracion = floor($pesoGramos / $data['cantidad_diaria_gramos']);
            $fechaEstimadaFin = date('Y-m-d', strtotime("+$diasDuracion days"));
        } else {
            $fechaEstimadaFin = null;
        }
        
        $stmt = $pdo->prepare("INSERT INTO alimentacion (mascota_id, producto_id, cantidad_diaria_gramos, fecha_inicio_bolsa, fecha_estimada_fin, alerta_dias_previos, telefono_contacto, notas) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([$data['mascota_id'], $data['producto_id'], $data['cantidad_diaria_gramos'], $data['fecha_inicio_bolsa'], $fechaEstimadaFin, $data['alerta_dias_previos'], $data['telefono_contacto'], $data['notas']]);
        
        echo json_encode(["id" => $pdo->lastInsertId(), "fecha_estimada_fin" => $fechaEstimadaFin, "message" => "Creado correctamente"]);
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $pdo->prepare("UPDATE alimentacion SET mascota_id = ?, producto_id = ?, cantidad_diaria_gramos = ?, fecha_inicio_bolsa = ?, alerta_dias_previos = ?, telefono_contacto = ?, notas = ? WHERE id = ?");
        $stmt->execute([$data['mascota_id'], $data['producto_id'], $data['cantidad_diaria_gramos'], $data['fecha_inicio_bolsa'], $data['alerta_dias_previos'], $data['telefono_contacto'], $data['notas'], $data['id']]);
        echo json_encode(["message" => "Actualizado correctamente"]);
        break;

    case 'DELETE':
        $id = $_GET['id'] ?? null;
        if ($id) {
            $stmt = $pdo->prepare("DELETE FROM alimentacion WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(["message" => "Eliminado correctamente"]);
        }
        break;
}
?>
