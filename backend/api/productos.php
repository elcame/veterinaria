<?php
require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $pdo->prepare("SELECT * FROM productos WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            $producto = $stmt->fetch();
            echo json_encode($producto ?: ["error" => "No encontrado"]);
        } else {
            $stmt = $pdo->query("SELECT * FROM productos ORDER BY categoria, nombre");
            echo json_encode($stmt->fetchAll());
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $pdo->prepare("INSERT INTO productos (nombre, descripcion, precio, peso_kg, categoria) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$data['nombre'], $data['descripcion'], $data['precio'], $data['peso_kg'], $data['categoria']]);
        echo json_encode(["id" => $pdo->lastInsertId(), "message" => "Creado correctamente"]);
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $pdo->prepare("UPDATE productos SET nombre = ?, descripcion = ?, precio = ?, peso_kg = ?, categoria = ? WHERE id = ?");
        $stmt->execute([$data['nombre'], $data['descripcion'], $data['precio'], $data['peso_kg'], $data['categoria'], $data['id']]);
        echo json_encode(["message" => "Actualizado correctamente"]);
        break;

    case 'DELETE':
        $id = $_GET['id'] ?? null;
        if ($id) {
            $stmt = $pdo->prepare("DELETE FROM productos WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(["message" => "Eliminado correctamente"]);
        }
        break;
}
?>
