# MapBiomas multitemporal y multicapa

Serie de seis GeoTIFF originales aportados para 2000, 2005, 2010, 2015, 2020 y 2025. Se conserva el piloto visual de 2024 por compatibilidad con las guías, sin estadísticas para ese año.

- Fuente: MapBiomas Ecuador, cobertura y uso del suelo. Atribución CC BY 4.0 según el visor anterior. La versión exacta de colección no figura inequívocamente en los ZIP aportados.
- Rásteres originales: una banda uint8, EPSG:4326, NoData 0, resolución aproximada 30 m; cuadrícula y paleta comunes.
- Visualización: seis PNG de códigos de clase, 1800 × 1731, EPSG:3857, vecino más cercano, recorte continental y litoral. Las capas generalizadas no se utilizan para calcular superficies.
- Superficies: intersección con los límites SNAP actuales de BioSIG, centros de píxel y áreas geodésicas por fila a resolución original. No representan límites históricos, superficies legales exactas ni censos de especies. Se excluyen Galápagos y Hermandad.
- 78 áreas, 6 años, 21 clases. Bajo Copé no tiene píxeles clasificados; otras áreas pueden tener cobertura parcial, especialmente marina. No interpretar NoData como cero observado. No sumar áreas superpuestas para un total nacional.
- area-stats.json registra metodología y hashes de origen; area-stats.csv contiene 9828 registros clase-área-año.
- Para recalcular: pip install rasterio numpy shapely pyproj; python scripts/calcular_mapbiomas_superficies.py --geojson map/assets/protected-areas.geojson --entrada /carpeta/con/los/seis/ZIP --salida map/assets/mapbiomas/area-stats.json. El script calcula superficies; conservar los metadatos y regenerar CSV si se sustituyen los datos.
- Pruebas: npm run check (incluye tests/mapbiomas-series.test.cjs).
