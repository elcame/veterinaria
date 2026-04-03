<?php
require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        if (isset($_GET['tipo_animal_id'])) {
            $stmt = $pdo->prepare("SELECT r.*, t.nombre as tipo_animal_nombre 
                                  FROM razas r 
                                  JOIN tipos_animales t ON r.tipo_animal_id = t.id 
                                  WHERE r.tipo_animal_id = ? ORDER BY r.nombre");
            $stmt->execute([$_GET['tipo_animal_id']]);
            echo json_encode($stmt->fetchAll());
        } elseif (isset($_GET['id'])) {
            $stmt = $pdo->prepare("SELECT r.*, t.nombre as tipo_animal_nombre 
                                  FROM razas r 
                                  JOIN tipos_animales t ON r.tipo_animal_id = t.id 
                                  WHERE r.id = ?");
            $stmt->execute([$_GET['id']]);
            $raza = $stmt->fetch();
            echo json_encode($raza ?: ["error" => "No encontrado"]);
        } else {
            $stmt = $pdo->query("SELECT r.*, t.nombre as tipo_animal_nombre 
                                 FROM razas r 
                                 JOIN tipos_animales t ON r.tipo_animal_id = t.id 
                                 ORDER BY t.nombre, r.nombre");
            echo json_encode($stmt->fetchAll());
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $pdo->prepare("INSERT INTO razas (tipo_animal_id, nombre, descripcion) VALUES (?, ?, ?)");
        $stmt->execute([$data['tipo_animal_id'], $data['nombre'], $data['descripcion']]);
        echo json_encode(["id" => $pdo->lastInsertId(), "message" => "Creado correctamente"]);
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $pdo->prepare("UPDATE razas SET tipo_animal_id = ?, nombre = ?, descripcion = ? WHERE id = ?");
        $stmt->execute([$data['tipo_animal_id'], $data['nombre'], $data['descripcion'], $data['id']]);
        echo json_encode(["message" => "Actualizado correctamente"]);
        break;

    case 'DELETE':
        $id = $_GET['id'] ?? null;
        if ($id) {
            $stmt = $pdo->prepare("DELETE FROM razas WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(["message" => "Eliminado correctamente"]);
        }
        break;
}
?>
