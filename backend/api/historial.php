<?php
require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        if (isset($_GET['mascota_id'])) {
            $stmt = $pdo->prepare("SELECT h.*, m.nombre as mascota_nombre 
                                  FROM historial_clinico h 
                                  JOIN mascotas m ON h.mascota_id = m.id 
                                  WHERE h.mascota_id = ? ORDER BY h.fecha DESC");
            $stmt->execute([$_GET['mascota_id']]);
            echo json_encode($stmt->fetchAll());
        } elseif (isset($_GET['id'])) {
            $stmt = $pdo->prepare("SELECT h.*, m.nombre as mascota_nombre 
                                  FROM historial_clinico h 
                                  JOIN mascotas m ON h.mascota_id = m.id 
                                  WHERE h.id = ?");
            $stmt->execute([$_GET['id']]);
            $historial = $stmt->fetch();
            
            if ($historial) {
                $stmtMed = $pdo->prepare("SELECT hm.*, p.nombre as producto_nombre 
                                        FROM historial_medicamentos hm 
                                        JOIN productos p ON hm.producto_id = p.id 
                                        WHERE hm.historial_id = ?");
                $stmtMed->execute([$_GET['id']]);
                $historial['medicamentos'] = $stmtMed->fetchAll();
            }
            
            echo json_encode($historial ?: ["error" => "No encontrado"]);
        } else {
            $stmt = $pdo->query("SELECT h.*, m.nombre as mascota_nombre 
                                 FROM historial_clinico h 
                                 JOIN mascotas m ON h.mascota_id = m.id 
                                 ORDER BY h.fecha DESC");
            echo json_encode($stmt->fetchAll());
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $pdo->prepare("INSERT INTO historial_clinico (mascota_id, diagnostico, tratamiento, observaciones, veterinario) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$data['mascota_id'], $data['diagnostico'], $data['tratamiento'], $data['observaciones'], $data['veterinario']]);
        $historialId = $pdo->lastInsertId();
        
        if (isset($data['medicamentos']) && is_array($data['medicamentos'])) {
            $stmtMed = $pdo->prepare("INSERT INTO historial_medicamentos (historial_id, producto_id, cantidad, dosis, frecuencia, duracion_dias) VALUES (?, ?, ?, ?, ?, ?)");
            foreach ($data['medicamentos'] as $med) {
                $stmtMed->execute([$historialId, $med['producto_id'], $med['cantidad'], $med['dosis'], $med['frecuencia'], $med['duracion_dias']]);
            }
        }
        
        echo json_encode(["id" => $historialId, "message" => "Creado correctamente"]);
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $pdo->prepare("UPDATE historial_clinico SET mascota_id = ?, diagnostico = ?, tratamiento = ?, observaciones = ?, veterinario = ? WHERE id = ?");
        $stmt->execute([$data['mascota_id'], $data['diagnostico'], $data['tratamiento'], $data['observaciones'], $data['veterinario'], $data['id']]);
        echo json_encode(["message" => "Actualizado correctamente"]);
        break;

    case 'DELETE':
        $id = $_GET['id'] ?? null;
        if ($id) {
            $stmt = $pdo->prepare("DELETE FROM historial_clinico WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(["message" => "Eliminado correctamente"]);
        }
        break;
}
?>
