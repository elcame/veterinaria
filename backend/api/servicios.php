<?php
require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $pdo->prepare("SELECT * FROM servicios WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            $servicio = $stmt->fetch();
            echo json_encode($servicio ?: ["error" => "No encontrado"]);
        } else {
            $stmt = $pdo->query("SELECT * FROM servicios ORDER BY nombre");
            echo json_encode($stmt->fetchAll());
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $pdo->prepare("INSERT INTO servicios (nombre, descripcion, precio, duracion_minutos) VALUES (?, ?, ?, ?)");
        $stmt->execute([$data['nombre'], $data['descripcion'], $data['precio'], $data['duracion_minutos']]);
        echo json_encode(["id" => $pdo->lastInsertId(), "message" => "Creado correctamente"]);
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $pdo->prepare("UPDATE servicios SET nombre = ?, descripcion = ?, precio = ?, duracion_minutos = ? WHERE id = ?");
        $stmt->execute([$data['nombre'], $data['descripcion'], $data['precio'], $data['duracion_minutos'], $data['id']]);
        echo json_encode(["message" => "Actualizado correctamente"]);
        break;

    case 'DELETE':
        $id = $_GET['id'] ?? null;
        if ($id) {
            $stmt = $pdo->prepare("DELETE FROM servicios WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(["message" => "Eliminado correctamente"]);
        }
        break;
}
?>
