# Gestor de gastos - pequeña aplicación web

Qué incluye:
- Formulario para añadir gastos (descripción, cantidad, fecha, categoría)
- Lista de gastos con botón para eliminar cada gasto
- Total acumulado que se actualiza automáticamente
- Gráfica de evolución diaria (línea)
- Gráfica circular (doughnut) por categorías
- Persistencia en localStorage

Cómo usar
1. Abrir `index.html` en el navegador (doble clic o servidor local).
2. Añadir gastos desde el formulario.
3. Las gráficas y el total se actualizarán automáticamente.

Notas de desarrollo
- Usa Chart.js desde CDN.
- Datos guardados en localStorage bajo la clave `expenses_v1`.

Próximos pasos sugeridos
- Añadir edición de gastos.
- Filtrado por rango de fechas.
- Exportar/importar CSV.
