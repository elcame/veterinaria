<?php
require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        if (isset($_GET['cliente_id'])) {
            $stmt = $pdo->prepare("SELECT m.*, c.nombre || ' ' || c.apellido as cliente_nombre, r.nombre as raza_nombre 
                                  FROM mascotas m 
                                  JOIN clientes c ON m.cliente_id = c.id 
                                  JOIN razas r ON m.raza_id = r.id 
                                  WHERE m.cliente_id = ? ORDER BY m.nombre");
            $stmt->execute([$_GET['cliente_id']]);
            echo json_encode($stmt->fetchAll());
        } elseif (isset($_GET['id'])) {
            $stmt = $pdo->prepare("SELECT m.*, c.nombre || ' ' || c.apellido as cliente_nombre, r.nombre as raza_nombre 
                                  FROM mascotas m 
                                  JOIN clientes c ON m.cliente_id = c.id 
                                  JOIN razas r ON m.raza_id = r.id 
                                  WHERE m.id = ?");
            $stmt->execute([$_GET['id']]);
            $mascota = $stmt->fetch();
            echo json_encode($mascota ?: ["error" => "No encontrado"]);
        } else {
            $stmt = $pdo->query("SELECT m.*, c.nombre || ' ' || c.apellido as cliente_nombre, r.nombre as raza_nombre 
                                 FROM mascotas m 
                                 JOIN clientes c ON m.cliente_id = c.id 
                                 JOIN razas r ON m.raza_id = r.id 
                                 ORDER BY m.nombre");
            echo json_encode($stmt->fetchAll());
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $pdo->prepare("INSERT INTO mascotas (nombre, cliente_id, raza_id, fecha_nacimiento, peso) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$data['nombre'], $data['cliente_id'], $data['raza_id'], $data['fecha_nacimiento'], $data['peso']]);
        echo json_encode(["id" => $pdo->lastInsertId(), "message" => "Creado correctamente"]);
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $pdo->prepare("UPDATE mascotas SET nombre = ?, cliente_id = ?, raza_id = ?, fecha_nacimiento = ?, peso = ? WHERE id = ?");
        $stmt->execute([$data['nombre'], $data['cliente_id'], $data['raza_id'], $data['fecha_nacimiento'], $data['peso'], $data['id']]);
        echo json_encode(["message" => "Actualizado correctamente"]);
        break;

    case 'DELETE':
        $id = $_GET['id'] ?? null;
        if ($id) {
            $stmt = $pdo->prepare("DELETE FROM mascotas WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(["message" => "Eliminado correctamente"]);
        }
        break;
}
?>
