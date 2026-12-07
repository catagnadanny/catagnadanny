"""Estadísticas a resolución original, no sobre las imágenes web.
Uso: python calcular_superficies.py --geojson protected-areas.geojson --entrada carpeta_de_ZIP --salida map/assets/mapbiomas/area-stats.json
Dependencias: rasterio numpy shapely pyproj.
"""
import argparse, json, tempfile, zipfile, math
from pathlib import Path
from contextlib import ExitStack
import rasterio
from rasterio.features import geometry_mask, geometry_window
from rasterio.errors import WindowError
from rasterio.windows import Window
from shapely.geometry import shape, mapping, box
from shapely.geometry.polygon import orient
from pyproj import Geod
import numpy as np
YEARS=[2000,2005,2010,2015,2020,2025]
GEOD=Geod(ellps='WGS84')
CODES={3,4,5,6,9,11,12,13,21,23,24,25,29,30,31,33,34,68,74,81,82}
def geometry_area(g):
    if g.is_empty:return 0.0
    if g.geom_type=='Polygon':return abs(GEOD.geometry_area_perimeter(orient(g,sign=1.0))[0])/10000
    return sum(geometry_area(p) for p in getattr(g,'geoms',[]))
def pixel_area(transform,row):
    x=transform.c; y=transform.f+row*transform.e; dx=transform.a; dy=transform.e
    a,_=GEOD.polygon_area_perimeter([x,x+dx,x+dx,x],[y,y,y+dy,y+dy]);return abs(a)/10000

def main():
    ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('--geojson',required=True);ap.add_argument('--entrada',required=True);ap.add_argument('--salida',required=True);args=ap.parse_args()
    features=json.loads(Path(args.geojson).read_text(encoding='utf8'))['features']
    assert len(features)==78 and len({f['properties']['id'] for f in features})==78,'Se requieren las 78 geometrías de BioSIG'
    geoms={f['properties']['id']:(f['properties']['name'],shape(f['geometry'])) for f in features}
    for key,(_,g) in geoms.items():
        if not g.is_valid:raise ValueError('Geometría inválida: '+key+'; revisar en origen sin corregir silenciosamente')
    out={'years':YEARS,'method':'Centro de píxel dentro de la geometría SNAP de BioSIG; superficie geodésica WGS84 por fila. NoData separado; los límites simplificados y los píxeles de borde introducen incertidumbre. No es una medición catastral ni de abundancia de especies.','areas':{key:{'name':name,'geometryHa':round(geometry_area(g),3),'years':{}} for key,(name,g) in geoms.items()}}
    base_grid=None
    with tempfile.TemporaryDirectory() as tmp:
        for y in YEARS:
            files=sorted(Path(args.entrada).glob(f'{y}*.zip'))
            if len(files)!=1:raise ValueError(f'Se necesita exactamente un ZIP para {y}')
            with zipfile.ZipFile(files[0]) as z:
                names=[n for n in z.namelist() if n.lower().endswith('.tif')];assert len(names)==1
                target=Path(tmp)/f'{y}.tif'
                import shutil
                with z.open(names[0]) as src,target.open('wb') as dst:shutil.copyfileobj(src,dst)
            with rasterio.open(target) as ds:
                if ds.crs.to_epsg()!=4326 or ds.count!=1 or ds.nodata!=0 or ds.transform.b or ds.transform.d:raise ValueError('Ráster no compatible')
                signature=(ds.width,ds.height,ds.crs,ds.transform,ds.nodata)
                if base_grid is None:base_grid=signature
                elif signature!=base_grid:raise ValueError('Cuadrículas de origen diferentes')
                rowweights=np.array([pixel_area(ds.transform,r) for r in range(ds.height)])
                domain=box(*ds.bounds)
                for key,(name,geom) in geoms.items():
                    totals=np.zeros(256,dtype=float);clipped=geom.intersection(domain)
                    if not clipped.is_empty and clipped.area>0:
                        try:w=geometry_window(ds,[mapping(clipped)]).intersection(Window(0,0,ds.width,ds.height))
                        except WindowError:w=None
                        if w is not None:
                            # Procesamiento por franjas, memoria acotada incluso para áreas grandes.
                            for start in range(int(w.row_off),int(w.row_off+w.height),256):
                                h=min(256,int(w.row_off+w.height)-start);sw=Window(w.col_off,start,w.width,h)
                                arr=ds.read(1,window=sw);inside=geometry_mask([mapping(clipped)],out_shape=arr.shape,transform=ds.window_transform(sw),invert=True,all_touched=False)
                                weights=np.broadcast_to(rowweights[start:start+h,None],arr.shape)
                                totals+=np.bincount(arr[inside],weights=weights[inside],minlength=256)
                    invalid=[i for i,t in enumerate(totals) if t>0 and i not in CODES|{0,27}]
                    if invalid:raise ValueError(f'Códigos inesperados {invalid} en {key}/{y}; actualizar leyenda antes de publicar')
                    classified=float(totals[list(CODES)].sum());unknown=float(totals[0]+totals[27]);outside=max(0,geometry_area(geom)-geometry_area(clipped))
                    out['areas'][key]['years'][str(y)]={'classifiedHa':round(classified,3),'unclassifiedWithinRasterHa':round(unknown,3),'outsideRasterGeometryHa':round(outside,3),'classes':{str(c):round(float(totals[c]),3) for c in sorted(CODES)}}
                print(f'{y}: {len(geoms)} áreas procesadas',flush=True)
            target.unlink()
    dest=Path(args.salida);dest.parent.mkdir(parents=True,exist_ok=True);dest.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
if __name__=='__main__':main()
