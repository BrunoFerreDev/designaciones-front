# Módulo Frontend: Proyecto del Designador

Documentación técnica y especificación de peticiones API HTTP para el proyecto Frontend del **Designador**.

---

## 🔒 Autenticación y Autorización
- **Header requerido**: `Authorization: Bearer <TOKEN_JWT>`
- **Roles autorizados**: `DESIGNADOR`, `PRESIDENTE`, `SUPERUSER`

---

## 📋 Tabla de Endpoints Disponibles

| Método | Endpoint | Descripción | Roles Autorizados |
| :--- | :--- | :--- | :--- |
| `POST` | `/designaciones` | Crear nueva designación | `DESIGNADOR`, `PRESIDENTE` |
| `PUT` | `/designaciones/{idDesignacion}` | Actualizar datos de designación | `DESIGNADOR`, `PRESIDENTE` |
| `GET` | `/designaciones/{idDesignacion}` | Obtener detalle por ID | `DESIGNADOR`, `PRESIDENTE`, `SECRETARIO`, `ARBITRO` |
| `GET` | `/designaciones/buscar` | Buscar por rango de fechas o fecha exacta | `DESIGNADOR`, `PRESIDENTE`, `SECRETARIO`, `ARBITRO` |
| `GET` | `/designaciones/mes` | Obtener designaciones por mes y año | `DESIGNADOR`, `PRESIDENTE`, `SECRETARIO`, `ARBITRO` |
| `GET` | `/designaciones?estado={n}` | Obtener designaciones paginadas por estado | `DESIGNADOR`, `PRESIDENTE`, `SECRETARIO`, `ARBITRO` |
| `GET` | `/designaciones/ultimas-designaciones` | Obtener últimas designaciones activas | `DESIGNADOR`, `PRESIDENTE`, `SECRETARIO`, `ARBITRO` |
| `DELETE` | `/designaciones/{idDesignacion}` | Eliminar designación | `DESIGNADOR`, `PRESIDENTE` |
| `POST` | `/designaciones/{idDesignacion}/arbitros` | Asignar árbitro (estándar, forzado u histórico) | `DESIGNADOR`, `PRESIDENTE` |
| `POST` | `/designaciones/{idDesignacion}/arbitros/bulk` | Asignación masiva de lista de árbitros | `DESIGNADOR`, `PRESIDENTE` |
| `DELETE` | `/designaciones/{idDesignacion}/arbitros/{idArbitro}` | Desasignar árbitro de la designación | `DESIGNADOR`, `PRESIDENTE` |
| `PUT` | `/designaciones/{idDesignacion}/aceptar` | Confirmar / aceptar designación | `DESIGNADOR`, `PRESIDENTE` |
| `PUT` | `/designaciones/{idDesignacion}/reprogramar` | Reprogramar jornada | `DESIGNADOR`, `PRESIDENTE` |
| `PUT` | `/designaciones/{idDesignacion}/cambiar-cancelado` | Cancelar jornada de designación | `DESIGNADOR`, `PRESIDENTE` |
| `PUT` | `/designaciones/{idDesignacion}/finalizar` | Finalizar jornada de designación | `DESIGNADOR`, `PRESIDENTE` |
| `POST` | `/designaciones/{idDesignacion}/sincronizar-arancel` | Recalcular y vincular montos de arancel | `DESIGNADOR`, `PRESIDENTE` |
| `GET` | `/designaciones/estadisticas` | Estadísticas generales de designaciones | `DESIGNADOR`, `PRESIDENTE`, `SECRETARIO` |
| `GET` | `/designaciones/estadisticas/arbitro/{idArbitro}` | Estadísticas detalladas de un árbitro | `DESIGNADOR`, `PRESIDENTE`, `SECRETARIO` |
| `GET` | `/designaciones/estadisticas/comparacion` | Comparativa mensual de árbitros | `DESIGNADOR`, `PRESIDENTE` |
| `GET` | `/canchas` | Obtener listado de canchas disponibles | `DESIGNADOR`, `PRESIDENTE`, `SECRETARIO` |
| `GET` | `/aranceles/vigentes` | Consultar aranceles vigentes por cancha | `DESIGNADOR`, `PRESIDENTE`, `SECRETARIO` |

---

## 🚀 Detalle de Peticiones y Payloads JSON

### 1. Crear Designación
- **Endpoint**: `POST /designaciones`
- **Body (`DesignacionDTO`)**:
```json
{
  "fecha": "2026-10-15T14:30:00",
  "idCancha": 2,
  "etapaCampeonato": "FECHA_NORMAL",
  "cantidadPartidos": 4,
  "detalle": "Jornada regular de juveniles"
}
```
> **Valores posibles para `etapaCampeonato`**: `FECHA_NORMAL`, `CLASIFICACION`, `CRUCES`, `FECHA_PICANTE`, `SEMIFINAL`, `FINAL`.

- **Respuesta (200 OK)**:
```json
{
  "idDesignacion": 15,
  "fecha": "2026-10-15T14:30:00",
  "cancha": {
    "idCancha": 2,
    "nombreCancha": "Cancha Central",
    "necesitaViaje": false
  },
  "etapaCampeonato": "FECHA_NORMAL",
  "cantidadPartidos": 4,
  "estadoDesignacion": 0,
  "detalleExtra": "Designación creada correctamente y sin detalles",
  "editable": true,
  "arbitrosDesignados": []
}
```

---

### 2. Asignar Árbitro a Designación
- **Endpoint**: `POST /designaciones/{idDesignacion}/arbitros`
- **Query Parameters**:
  - `idArbitro` (Long, Requerido)
  - `forzar` (Boolean, Opcional, defecto `false`) -> Saltea validación estricta de etapa.
  - `historico` (Boolean, Opcional, defecto `false`) -> Asigna sin comprobación previa.

- **Ejemplo de Request**:
`POST /designaciones/15/arbitros?idArbitro=8&forzar=false&historico=false`

- **Respuesta Error (400 Bad Request)** (Si incumple reglas de chofer/viaje/suspensión):
```json
{
  "message": "No se puede asignar: la cancha requiere viaje y la cuadrilla no cuenta con ningún vehículo o chofer asignado."
}
```

- **Respuesta Exitosa (200 OK)**:
Retorna la `GetDesignacionDTO` actualizada con la lista de árbitros asignados.

---

### 3. Asignación Masiva (`Bulk`)
- **Endpoint**: `POST /designaciones/{idDesignacion}/arbitros/bulk`
- **Body**: Array de IDs de Árbitros (`List<Long>`)
```json
[8, 12, 19]
```

---

### 4. Sincronizar Arancel Automático
- **Endpoint**: `POST /designaciones/{idDesignacion}/sincronizar-arancel`
- **Respuesta (200 OK)**:
```json
"Aranceles Actualizados"
```

---

### 5. Comparativa de Estadísticas de Árbitros
- **Endpoint**: `GET /designaciones/estadisticas/comparacion?idsArbitros=8,12,19&mesInicio=1&mesFin=9`
- **Respuesta (200 OK)**:
```json
{
  "comparacionArbitros": [
    {
      "idArbitro": 8,
      "nombreCompleto": "Juan Pérez",
      "totalDesignaciones": 12,
      "totalPartidosDirigidos": 36,
      "totalMontoPercibido": 180000.00,
      "designacionesPorEstado": {
        "Finalizada": 10,
        "Cancelada": 1,
        "Suspendida": 1
      },
      "designacionesDetalle": [
        {
          "idDesignacion": 15,
          "fecha": "2026-09-10T15:00:00",
          "nombreCancha": "Cancha Club Mitre",
          "etapaCampeonato": "FECHA_NORMAL",
          "cantidadPartidos": 3,
          "estadoDesignacion": "Finalizada",
          "categoriaArbitroEnDesignacion": "PRINCIPAL_1",
          "partidosDirigidos": 3,
          "montoPercibido": 15000.00
        }
      ]
    }
  ]
}
```
