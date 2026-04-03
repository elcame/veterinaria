<?php
require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $pdo->prepare("SELECT * FROM tipos_animales WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            $tipo = $stmt->fetch();
            echo json_encode($tipo ?: ["error" => "No encontrado"]);
        } else {
            $stmt = $pdo->query("SELECT * FROM tipos_animales ORDER BY nombre");
            echo json_encode($stmt->fetchAll());
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $pdo->prepare("INSERT INTO tipos_animales (nombre, descripcion) VALUES (?, ?)");
        $stmt->execute([$data['nombre'], $data['descripcion']]);
        echo json_encode(["id" => $pdo->lastInsertId(), "message" => "Creado correctamente"]);
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $pdo->prepare("UPDATE tipos_animales SET nombre = ?, descripcion = ? WHERE id = ?");
        $stmt->execute([$data['nombre'], $data['descripcion'], $data['id']]);
        echo json_encode(["message" => "Actualizado correctamente"]);
        break;

    case 'DELETE':
        $id = $_GET['id'] ?? null;
        if ($id) {
            $stmt = $pdo->prepare("DELETE FROM tipos_animales WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(["message" => "Eliminado correctamente"]);
        }
        break;
}
?>
