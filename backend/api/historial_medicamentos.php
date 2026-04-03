<?php
require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        if (isset($_GET['historial_id'])) {
            $stmt = $pdo->prepare("SELECT hm.*, p.nombre as producto_nombre, p.precio 
                                  FROM historial_medicamentos hm 
                                  JOIN productos p ON hm.producto_id = p.id 
                                  WHERE hm.historial_id = ?");
            $stmt->execute([$_GET['historial_id']]);
            echo json_encode($stmt->fetchAll());
        } elseif (isset($_GET['id'])) {
            $stmt = $pdo->prepare("SELECT hm.*, p.nombre as producto_nombre, p.precio 
                                  FROM historial_medicamentos hm 
                                  JOIN productos p ON hm.producto_id = p.id 
                                  WHERE hm.id = ?");
            $stmt->execute([$_GET['id']]);
            echo json_encode($stmt->fetch() ?: ["error" => "No encontrado"]);
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $pdo->prepare("INSERT INTO historial_medicamentos (historial_id, producto_id, cantidad, dosis, frecuencia, duracion_dias) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([$data['historial_id'], $data['producto_id'], $data['cantidad'], $data['dosis'], $data['frecuencia'], $data['duracion_dias']]);
        echo json_encode(["id" => $pdo->lastInsertId(), "message" => "Agregado correctamente"]);
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $pdo->prepare("UPDATE historial_medicamentos SET historial_id = ?, producto_id = ?, cantidad = ?, dosis = ?, frecuencia = ?, duracion_dias = ? WHERE id = ?");
        $stmt->execute([$data['historial_id'], $data['producto_id'], $data['cantidad'], $data['dosis'], $data['frecuencia'], $data['duracion_dias'], $data['id']]);
        echo json_encode(["message" => "Actualizado correctamente"]);
        break;

    case 'DELETE':
        $id = $_GET['id'] ?? null;
        if ($id) {
            $stmt = $pdo->prepare("DELETE FROM historial_medicamentos WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(["message" => "Eliminado correctamente"]);
        }
        break;
}
?>
