/* BioSIG · Servicios de regulación. El código SNAP enlaza cada explicación con
   el ambiente de su ficha. Las fuentes temáticas explican el mecanismo.
   inferred distingue una función plausible de un proceso o dato de regulación
   indicado por la ficha. Ningún valor se calcula a partir de MapBiomas. */
(function () {
 'use strict';
 const atlas = 'https://www.ambienteyenergia.gob.ec/atlas-del-sistema-nacional-de-areas-protegidas-del-ecuador/';
 const references = {
  "paramo": [
    [
      "FONAG · El agua en el páramo",
      "https://www.fonag.org.ec/web/wp-content/uploads/2024/06/Agua-a-Fondo-Edicion-2.pdf#page=4"
    ]
  ],
  "forest": [
    [
      "FAO · Los bosques y el agua",
      "https://www.fao.org/sustainable-forest-management-toolbox/modules/forest-and-water/es"
    ]
  ],
  "mist": [
    [
      "FAO · Cómo los bosques captan humedad",
      "https://www.fao.org/4/w6251s/w6251s06.htm"
    ]
  ],
  "carbon": [
    [
      "FAO · Los bosques y el cambio climático",
      "https://www.fao.org/forestry/sfm/forests-and-climate-change/es"
    ]
  ],
  "wetland": [
    [
      "EPA · Funciones de los humedales",
      "https://www.epa.gov/sites/production/files/2021-01/documents/functions_values_of_wetlands.pdf#page=1"
    ]
  ],
  "mangrove": [
    [
      "NOAA · La protección que ofrecen los manglares",
      "https://oceanservice.noaa.gov/facts/mangroves.html"
    ]
  ],
  "shade": [
    [
      "EPA · Árboles y temperatura urbana",
      "https://www.epa.gov/heatislands/benefits-trees-and-vegetation"
    ]
  ],
  "beach": [
    [
      "NOAA · Las playas y la energía del oleaje",
      "https://repository.library.noaa.gov/view/noaa/13849/noaa_13849_DS1.pdf#page=95"
    ]
  ],
  "plankton": [
    [
      "Instituto Nacional de Pesca · Fitoplancton cerca de Santa Clara",
      "https://institutopesca.gob.ec/wp-content/uploads/2018/01/Informe-final-Crucero-Noviembre-2018.pdf#page=36"
    ],
    [
      "NOAA · El transporte de carbono en el océano",
      "https://oceanexplorer.noaa.gov/ocean-fact/water-column/"
    ]
  ],
  "sponge": [
    [
      "NOAA · Cómo filtran el agua las esponjas",
      "https://oceanservice.noaa.gov/facts/sponge.html"
    ]
  ],
  "urchin": [
    [
      "UPSE · Los erizos de El Pelado",
      "https://repositorio.upse.edu.ec/bitstream/46000/10147/1/UPSE-TBI-2023-0045.pdf#page=50"
    ],
    [
      "NOAA · Erizos y algas en los arrecifes",
      "https://sanctuaries.noaa.gov/news/2026/restoring-balance.html"
    ]
  ],
  "shark": [
    [
      "NOAA · La función de los tiburones",
      "https://sanctuaries.noaa.gov/news/2025/how-sharks-keep-the-ocean-healthy.html"
    ]
  ]
};
 const areas = {
  "HB01018": {"page":19,"source":"paramo","inferred":true,"title":"Regulación hídrica","description":"En las zonas altas de Cotacachi Cayapas, el suelo del páramo puede retener la lluvia y soltarla poco a poco. Así ayuda a mantener el caudal de las vertientes entre lluvias."},
  "HB01015": {"page":20,"source":"paramo","inferred":false,"title":"Regulación hídrica","description":"Los humedales de Ñucanchi Turupamba almacenan agua y la liberan gradualmente. Así moderan los cambios de caudal en los cursos que abastecen a las poblaciones cercanas."},
  "HB01002": {"page":21,"source":"paramo","inferred":false,"title":"Regulación del agua y del clima","description":"Los suelos del páramo retienen parte de la lluvia y liberan el agua poco a poco hacia las quebradas. Los pajonales y los suelos también almacenan carbono, lo que contribuye a regular el clima."},
  "HB01001": {"page":22,"source":"paramo","inferred":true,"title":"Regulación de caudales","description":"En el Cajas, las lagunas y los suelos húmedos del páramo pueden retener agua entre lluvias y sostener el caudal de los ríos Tomebamba y Yanuncay, que abastecen a Cuenca."},
  "HB01005": {"page":23,"source":"forest","inferred":true,"title":"Control de la erosión","description":"En el bosque seco de Machalilla, las raíces de ceibos y guayacanes sujetan el suelo. La hojarasca amortigua la lluvia y ayuda a reducir el arrastre de tierra."},
  "HB01007": {"page":24,"source":"wetland","inferred":true,"title":"Regulación hídrica","description":"Las lagunas de Atillo pueden retener temporalmente el agua que llega de las montañas y moderar los cambios de caudal en los cursos que alimentan al Pastaza."},
  "HB01009": {"page":25,"source":"carbon","inferred":false,"title":"Regulación del clima","description":"Los árboles del Yasuní incorporan carbono al crecer y lo almacenan en sus troncos y raíces. Conservar el bosque amazónico ayuda a mantener ese carbono fuera de la atmósfera."},
  "HB01006": {"page":26,"source":"paramo","inferred":false,"title":"Regulación de caudales","description":"Las Lagunas del Compadre almacenan parte del agua de las montañas y la liberan de forma gradual. Así ayudan a regular el caudal en las cuencas de Catamayo y Zamora."},
  "HB01012": {"page":27,"source":"paramo","inferred":false,"title":"Regulación hídrica","description":"En las cabeceras del Antisana, los pajonales, las plantas de almohadilla y el suelo del páramo retienen humedad. Esa reserva ayuda a sostener el flujo de agua hacia las poblaciones que dependen de estas fuentes."},
  "HB01008": {"page":28,"source":"forest","inferred":true,"title":"Control de la erosión","description":"En las laderas del Sumaco, las copas de los árboles interceptan la lluvia y las raíces sujetan la tierra. Estos procesos pueden reducir el arrastre de sedimentos hacia los ríos del piedemonte."},
  "HB01004": {"page":29,"source":"paramo","inferred":false,"title":"Regulación del agua y del clima","description":"Las turberas y los páramos de Llanganates retienen agua y la liberan lentamente. El suelo saturado también conserva carbono en la materia orgánica que se acumula con el tiempo."},
  "HB01041": {"page":30,"source":"paramo","inferred":true,"title":"Regulación hídrica","description":"Los páramos y las lagunas de Yacuri pueden almacenar agua durante las lluvias y seguir alimentando los cursos de la cuenca Mayo-Chinchipe cuando disminuye la precipitación."},
  "HB01055": {"page":31,"source":"forest","inferred":true,"title":"Control de la erosión","description":"En las pendientes de Río Negro Sopladora, las raíces del bosque ayudan a mantener el suelo en su lugar. Así puede llegar menos sedimento a las microcuencas que abastecen al Austro."},
  "HB01026": {"page":32,"source":"forest","inferred":true,"title":"Protección del suelo","description":"Dentro de la caldera del Pasochoa, la hojarasca del bosque y el matorral húmedo amortiguan el impacto de la lluvia. Sus raíces ayudan a frenar la pérdida de suelo en las laderas."},
  "HB01028": {"page":33,"source":"mangrove","inferred":false,"title":"Protección de las orillas","description":"En el estuario del río Chone, las raíces de los mangles frenan el agua y retienen sedimentos. Así ayudan a estabilizar las orillas de las islas Corazón y Fragatas."},
  "HB01030": {"page":34,"source":"forest","inferred":true,"title":"Regulación de la escorrentía","description":"En La Chiquita, el suelo cubierto de hojas facilita que la lluvia se infiltre. Esto puede reducir la cantidad de agua y de tierra que corre por la superficie hacia las pequeñas cuencas del Chocó."},
  "HB01025": {"page":35,"source":"mangrove","inferred":false,"title":"Protección frente al oleaje","description":"En las desembocaduras de Muisne, Cojimíes y Bunche, las raíces y los troncos del manglar frenan el movimiento del agua. Así amortiguan las marejadas y ayudan a proteger las orillas."},
  "HB01034": {"page":36,"source":"forest","inferred":true,"title":"Protección de las nacientes","description":"El bosque de las zonas altas de El Zarza ayuda a retener el suelo sobre las mesetas de arenisca. Esto puede limitar el arrastre de sedimentos hacia las nacientes que alimentan al Zamora."},
  "HB01036": {"page":37,"source":"mangrove","inferred":false,"title":"Retención de sedimentos","description":"Las raíces de los mangles de El Morro reducen la velocidad del agua en los esteros. Las partículas en suspensión se depositan entre las raíces y ayudan a estabilizar las orillas."},
  "HB01037": {"page":38,"source":"mangrove","inferred":false,"title":"Control de la erosión costera","description":"En la desembocadura del Esmeraldas, el mangle rojo y el blanco retienen sedimentos y sujetan el suelo. Así contribuyen a conservar las orillas de canales e islas."},
  "HB01038": {"page":39,"source":"mist","inferred":false,"title":"Captación y regulación del agua","description":"En Pacoche, la vegetación atrapa pequeñas gotas de neblina marina. El agua que gotea al suelo ayuda a mantener la humedad y a alimentar las vertientes que usan las comunidades cercanas."},
  "HB01043": {"page":40,"source":"forest","inferred":false,"title":"Regulación hídrica","description":"El bosque húmedo de El Pambilar favorece la infiltración de la lluvia. Esto reduce el flujo rápido de agua sobre la superficie y ayuda a regular los aportes a la cuenca del Esmeraldas."},
  "HB01053": {"page":41,"source":"mist","inferred":true,"title":"Regulación de la humedad","description":"En las laderas de Chongón-Colonche, las hojas de los bosques de Samama Mumbes pueden interceptar la neblina costera. Al gotear, parte de esa agua mantiene húmedo el suelo."},
  "HB01059": {"page":42,"source":"mist","inferred":true,"title":"Regulación hídrica","description":"En el bosque nublado de Bellavista-Tandayapa, las copas y los musgos pueden captar gotas de niebla. Parte del agua llega al suelo y alimenta las vertientes de la cuenca del Guayllabamba."},
  "HB01060": {"page":43,"source":"paramo","inferred":false,"title":"Regulación de caudales","description":"Los suelos de los páramos y humedales de Ichubamba Yasepán almacenan agua y la liberan gradualmente. Así contribuyen a mantener el caudal de los afluentes del Chambo."},
  "HB01070": {"page":44,"source":"forest","inferred":true,"title":"Protección de la calidad del agua","description":"En los bosques del río Zuñag, la hojarasca amortigua la lluvia y las raíces retienen tierra. Esto puede reducir el arrastre de partículas hacia las nacientes del sistema del Pastaza."},
  "HB01074": {"page":45,"source":"forest","inferred":true,"title":"Control de la erosión","description":"En las pendientes pronunciadas de Mashpi Tayra, las raíces sujetan el suelo y el follaje reduce el impacto de la lluvia. Esto ayuda a limitar la entrada de sedimentos en los ríos del noroccidente."},
  "HB01075": {"page":46,"source":"paramo","inferred":false,"title":"Regulación hídrica","description":"En Ponce Paluguillo, los suelos volcánicos del páramo almacenan la lluvia entre pajonales y almohadillas. Su liberación gradual ayuda a mantener el flujo hacia las fuentes de agua de Quito."},
  "HB01076": {"page":47,"source":"forest","inferred":false,"title":"Regulación de la calidad del agua","description":"La vegetación que rodea las fuentes de Pimampiro retiene suelo y reduce la llegada de sedimentos al agua. Así contribuye a mantener su calidad para las comunidades y los cultivos."},
  "HB01077": {"page":48,"source":"paramo","inferred":false,"title":"Regulación de caudales","description":"Los humedales de las cabeceras del Machángara y del Tomebamba retienen agua y la liberan gradualmente. Así ayudan a mantener el caudal que llega a Cuenca entre periodos de lluvia."},
  "HB01078": {"page":49,"source":"carbon","inferred":false,"title":"Regulación del clima","description":"Los árboles de gran porte del bosque de Canandé almacenan carbono en su madera y sus raíces. La conservación de este bosque del Chocó ayuda a evitar que ese carbono vuelva a la atmósfera."},
  "HB01079": {"page":50,"source":"mist","inferred":true,"title":"Regulación hídrica","description":"En Machay, las copas del bosque nublado pueden recoger gotas de niebla. Parte de esa humedad llega al suelo y contribuye al flujo de agua hacia la cuenca del Pastaza."},
  "HB01080": {"page":51,"source":"carbon","inferred":false,"title":"Regulación del clima","description":"Los árboles del bosque siempreverde del río Manduriacu incorporan carbono al crecer. Al conservar el bosque se mantiene parte de ese carbono almacenado en la madera y las raíces."},
  "HB01810": {"page":52,"source":"mist","inferred":false,"title":"Regulación de la humedad","description":"En Virgen del Rosario, el bosque nublado intercepta la humedad que llega a las montañas. Las gotas que se acumulan en las hojas y caen al suelo ayudan a mantener la humedad bajo la vegetación."},
  "HB01024": {"page":53,"source":"wetland","inferred":true,"title":"Amortiguación de crecidas","description":"Cuando sube el nivel de los ríos Cuyabeno, Lagartococha y Aguarico, parte del agua puede extenderse por los bosques inundables y las lagunas. Ese almacenamiento temporal ayuda a moderar las crecidas."},
  "HB01023": {"page":54,"source":"paramo","inferred":true,"title":"Control de la erosión","description":"Alrededor del Chimborazo y del Carihuairazo, las raíces de los pajonales y las plantas de almohadilla ayudan a sujetar el suelo. En los sectores con vegetación, esto puede reducir la erosión por lluvia."},
  "HB01027": {"page":55,"source":"mangrove","inferred":false,"title":"Regulación de la calidad del agua","description":"En los esteros de El Salado, las raíces del manglar frenan el agua y favorecen que se depositen partículas. Así el manglar retiene sedimentos y parte de los nutrientes que transportan."},
  "HB01039": {"page":56,"source":"forest","inferred":true,"title":"Protección del suelo costero","description":"En la parte terrestre de la Puntilla de Santa Elena, las raíces de los matorrales secos ayudan a fijar el suelo. En los sectores cubiertos por vegetación pueden reducir la erosión durante las lluvias."},
  "HB01031": {"page":57,"source":"paramo","inferred":true,"title":"Regulación hídrica","description":"En los remanentes de páramo nativo de El Boliche, el suelo bajo las plantas de almohadilla puede retener lluvia y liberarla lentamente hacia las vertientes."},
  "HB01032": {"page":58,"source":"forest","inferred":true,"title":"Control de sedimentos","description":"El bosque seco y el matorral que rodean el embalse de Chongón ayudan a sujetar el suelo. Durante las lluvias pueden reducir la cantidad de sedimentos que llega al agua de Parque Lago."},
  "HB01042": {"page":59,"source":"wetland","inferred":false,"title":"Amortiguación de inundaciones","description":"Cuando crece el río Guayas, los humedales y bosques inundables de la isla Santay reciben parte del agua. Al almacenarla temporalmente, ayudan a moderar las inundaciones."},
  "HB01044": {"page":60,"source":"shade","inferred":true,"title":"Regulación de la temperatura","description":"En Los Samanes, las copas de samanes, ceibos y guayacanes dan sombra y sus hojas liberan vapor de agua. Ambos procesos ayudan a refrescar los espacios verdes de Guayaquil."},
  "HB01046": {"page":61,"source":"beach","inferred":true,"title":"Protección frente al oleaje","description":"En Playas de Villamil, las olas pierden parte de su energía al romper y avanzar sobre la playa. La franja de arena puede amortiguar el impacto del oleaje sobre la zona situada detrás de ella."},
  "HB01047": {"page":62,"source":"paramo","inferred":false,"title":"Regulación de caudales","description":"En Quimsacocha, los suelos bajo pajonales y almohadillas retienen agua de lluvia y la liberan lentamente. Así ayudan a mantener el flujo hacia las cuencas de la vertiente del Pacífico."},
  "HB01029": {"page":64,"source":"plankton","inferred":true,"title":"Regulación del clima","description":"En las aguas cercanas a la isla Santa Clara, el fitoplancton toma dióxido de carbono durante la fotosíntesis. Parte de ese carbono puede descender hacia aguas más profundas y permanecer allí durante un tiempo."},
  "HB01040": {"page":65,"source":"sponge","inferred":true,"title":"Filtración del agua","description":"En los arrecifes rocosos de Galera San Francisco, las esponjas bombean agua a través de sus poros y retienen bacterias y otras partículas. Este proceso puede contribuir a mantener la calidad del agua del arrecife."},
  "HB01048": {"page":66,"source":"urchin","inferred":true,"title":"Control del crecimiento de algas","description":"En los fondos rocosos de El Pelado, los erizos herbívoros comen algas adheridas a las rocas. Al limitar su crecimiento pueden mantener espacios disponibles para otros organismos del arrecife."},
  "HB01050": {"page":67,"source":"shark","inferred":true,"title":"Regulación de poblaciones marinas","description":"En Cantagallo-Machalilla, los tiburones que se alimentan de otros peces pueden limitar la abundancia de sus presas e influir en el equilibrio de la red alimentaria marina."},
  "HB01052": {"page":68,"source":"sponge","inferred":true,"title":"Filtración del agua","description":"En los fondos rocosos de Bajo Copé, las esponjas se alimentan al filtrar el agua. Al retener microorganismos y partículas en suspensión pueden contribuir a la calidad del agua alrededor del bajo."},
  "HB01066": {"page":69,"source":"beach","inferred":true,"title":"Protección de la costa","description":"En Puerto Cabuyal y Punta San Clemente, las playas arenosas pueden disipar parte de la energía de las olas al romper. Así ayudan a reducir el impacto del oleaje sobre la franja costera."},
  "HB01021": {"page":71,"source":"mangrove","inferred":false,"title":"Retención de sedimentos","description":"En los canales de marea de Churute, las raíces del manglar frenan la corriente y retienen partículas de suelo. Esto ayuda a estabilizar las orillas y a regular el transporte de sedimentos en el estuario."},
  "HB01014": {"page":72,"source":"paramo","inferred":false,"title":"Regulación hídrica","description":"En El Ángel, los frailejones retienen humedad y los suelos del páramo, las lagunas y los humedales almacenan agua. La liberación gradual de esa reserva sostiene los caudales entre lluvias."},
  "HB01019": {"page":73,"source":"paramo","inferred":true,"title":"Regulación hídrica","description":"En las zonas altas de Los Ilinizas, los suelos del páramo pueden guardar parte de la lluvia y liberarla poco a poco. Esto ayuda a sostener las vertientes que nacen en las montañas."},
  "HB01020": {"page":74,"source":"mist","inferred":true,"title":"Captación de humedad","description":"Los bosques de garúa de Mache Chindul interceptan el aire húmedo de la costa. Las gotas que se forman sobre hojas y ramas pueden alcanzar el suelo y mantenerlo húmedo cuando llueve poco."},
  "HB01016": {"page":75,"source":"mangrove","inferred":false,"title":"Protección de la costa","description":"En los estuarios de Cayapas y Mataje, los troncos y raíces de los mangles frenan las corrientes y amortiguan el oleaje. También atrapan sedimentos que ayudan a proteger las orillas de la erosión."},
  "HB01013": {"page":76,"source":"forest","inferred":true,"title":"Control de la erosión","description":"En Arenillas, las raíces del bosque y el matorral seco sujetan la tierra durante la estación seca. Cuando vuelven las lluvias, la hojarasca ayuda a reducir el arrastre de suelo."},
  "HB01017": {"page":77,"source":"carbon","inferred":false,"title":"Regulación del clima","description":"En Cofán Bermejo, los árboles de los bosques de piedemonte y montaña retiran dióxido de carbono del aire al crecer. Parte del carbono permanece almacenado en la madera y en las raíces."},
  "HB01010": {"page":78,"source":"wetland","inferred":true,"title":"Amortiguación de crecidas","description":"Los humedales y bosques inundables que rodean la laguna de Limoncocha pueden almacenar agua cuando sube el nivel de la laguna. Esta retención temporal ayuda a moderar las crecidas."},
  "HB01033": {"page":79,"source":"forest","inferred":true,"title":"Protección de las fuentes de agua","description":"En las montañas de El Cóndor, las raíces del bosque siempreverde sujetan la tierra y la hojarasca amortigua la lluvia. Así puede llegar menos sedimento a las fuentes de agua."},
  "HB01035": {"page":80,"source":"forest","inferred":true,"title":"Protección de las nacientes","description":"En las cabeceras del río Quimi, la vegetación y la hojarasca ayudan a frenar el agua que corre sobre el suelo. Esto puede reducir la erosión y la llegada de sedimentos al río."},
  "HB01045": {"page":81,"source":"forest","inferred":true,"title":"Control de la erosión","description":"En las montañas y mesetas de Cerro Plateado, las raíces del bosque nublado y del matorral fijan el suelo sobre la arenisca. Esto ayuda a proteger las nacientes frente al arrastre de tierra."},
  "HB01049": {"page":82,"source":"paramo","inferred":false,"title":"Regulación de caudales","description":"En Colonso Chalupas, los páramos almacenan parte de la lluvia y los suelos del bosque favorecen la infiltración. Estos procesos moderan los cambios de caudal en las fuentes que abastecen a Tena."},
  "HB01022": {"page":83,"source":"forest","inferred":true,"title":"Protección de las laderas","description":"En la caldera del Pululahua, el bosque nublado y el matorral amortiguan el impacto de las gotas de lluvia. Sus raíces ayudan a reducir la pérdida de suelo en las laderas volcánicas."},
  "HB01058": {"page":84,"source":"mist","inferred":false,"title":"Regulación hídrica","description":"En la Cordillera Oriental del Carchi, la vegetación atrapa la humedad de la niebla y el páramo retiene agua. Ambos procesos ayudan a regular los aportes a las cuencas del Chingual y del San Miguel."},
  "HB01061": {"page":85,"source":"paramo","inferred":true,"title":"Regulación de caudales","description":"Los suelos del páramo de Yacuambi pueden retener parte de la lluvia y liberarla entre periodos húmedos. Esto ayuda a mantener las vertientes que alimentan al río Yacuambi y a la cuenca del Zamora."},
  "HB01062": {"page":86,"source":"forest","inferred":false,"title":"Regulación hídrica","description":"En Mazán, los suelos del bosque montano favorecen la infiltración de la lluvia. El agua que se libera de forma gradual ayuda a regular las fuentes de los ríos Mazán y Tomebamba que abastecen a la población."},
  "HB01063": {"page":87,"source":"paramo","inferred":true,"title":"Regulación hídrica","description":"En las laderas del Taita Imbabura, los suelos del páramo pueden almacenar agua y liberarla poco a poco. Esto ayuda a sostener las vertientes vinculadas con San Pablo y Yaguarcocha."},
  "HB01067": {"page":88,"source":"paramo","inferred":false,"title":"Regulación de caudales","description":"Las turberas, los pajonales y las lagunas de Curiquingue Gallocantana retienen agua en la montaña. Al liberarla lentamente mantienen el flujo hacia las tierras bajas durante los periodos con menos lluvia."},
  "HB01051": {"page":89,"source":"forest","inferred":true,"title":"Control de la erosión","description":"En las pendientes de Siete Iglesias, las raíces del bosque nublado sujetan la tierra. Esto ayuda a reducir el arrastre de sedimentos hacia las nacientes de los ríos Panía y Siete Iglesias."},
  "HB01054": {"page":90,"source":"mist","inferred":false,"title":"Regulación hídrica","description":"Los bosques de La Bonita interceptan gotas de neblina en sus hojas y ramas. Parte de esa agua llega al suelo y ayuda a mantener la humedad en las cuencas de la vertiente oriental."},
  "HB01056": {"page":91,"source":"forest","inferred":true,"title":"Protección de la calidad del agua","description":"En Tambillo, la cubierta del bosque nublado y las raíces de árboles como el aliso protegen el suelo de la lluvia. Esto puede reducir el aporte de sedimentos a las nacientes que se usan para consumo y riego."},
  "HB01057": {"page":92,"source":"paramo","inferred":false,"title":"Regulación hídrica","description":"En Marcos Pérez de Castilla, las plantas de almohadilla y los suelos húmedos del páramo retienen agua. Su liberación gradual ayuda a mantener las nacientes de ríos que fluyen hacia la Amazonía."},
  "HB01071": {"page":93,"source":"forest","inferred":true,"title":"Protección del suelo y del agua","description":"En Tiwi Nunka, las raíces del bosque húmedo sujetan el suelo de las laderas de arenisca. La vegetación ayuda a reducir el arrastre de tierra hacia las vertientes que alimentan al Zamora."},
  "HB01064": {"page":94,"source":"mist","inferred":false,"title":"Captación de agua y protección del suelo","description":"En Neblina Piedra, las copas y los musgos recogen gotas de niebla. Las raíces del bosque montano ayudan a estabilizar el suelo y reducen el arrastre de tierra por la lluvia."},
  "HB01065": {"page":95,"source":"forest","inferred":true,"title":"Regulación de la escorrentía","description":"En Neblina Sur, la hojarasca y los suelos del bosque montano favorecen la infiltración de la lluvia. Así puede disminuir el volumen de agua que corre de inmediato hacia los cauces."},
  "HB01069": {"page":96,"source":"forest","inferred":true,"title":"Control de la erosión","description":"En Candelaria, el follaje y la hojarasca del bosque húmedo amortiguan el impacto de las lluvias. Esto ayuda a limitar el arrastre de tierra hacia las quebradas y cascadas."},
  "HB01072": {"page":97,"source":"paramo","inferred":true,"title":"Regulación hídrica","description":"En Neblina Norte, los suelos del páramo retienen agua y el bosque de montaña favorece la infiltración. Ambos procesos pueden sostener las vertientes que alimentan al Chingual."},
  "HB01073": {"page":98,"source":"forest","inferred":true,"title":"Protección del suelo","description":"En el bosque seco de Cazaderos, las raíces de ceibos, guayacanes y algarrobos sujetan la tierra. La capa de hojas caídas ayuda a reducir la erosión al regresar las lluvias."}
 };

 function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
 }

 function sourceLink(label, url) {
  const link = element('a', 'reg-link', label);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
 }

 function card(id, { carbon, areaName } = {}) {
  const item = areas[id];
  if (!item) return null;
  const body = element('div', 'reg-body');
  const heading = areaName ? 'Servicio de regulación · ' + areaName : 'Servicio de regulación';
  body.append(element('strong', 'reg-heading', heading));
  body.append(element('span', 'reg-type', item.title));
  if (item.inferred) body.append(element('span', 'reg-inference', 'Función potencial del ecosistema'));
  body.append(element('p', 'reg-description', item.description));

  const hasStock = carbon && carbon.value && carbon.unit;
  if (hasStock) {
   body.append(element('span', 'reg-carbon', 'Carbono almacenado según el Atlas · ' + carbon.value + ' ' + carbon.unit));
  }
  const detail = element('details', 'reg-detail');
  detail.append(element('summary', '', 'Fuentes y alcance'));
  detail.append(element('p', '', item.inferred
   ? 'BioSIG relaciona los ambientes y organismos de esta área con el proceso descrito en las fuentes. Su efecto local requiere mediciones específicas.'
   : 'BioSIG explica el proceso a partir de los datos de la ficha del Atlas y de las fuentes sobre su funcionamiento.'));
  if (hasStock) {
   detail.append(element('p', '', 'El carbono almacenado contribuye a regular el clima al mantenerse fuera de la atmósfera. La cifra expresa toneladas de carbono por hectárea y no indica cuánto se captura al año.'));
  }
  detail.append(sourceLink('Atlas SNAP 2026 · pág. ' + item.page, atlas));
  for (const [label, url] of references[item.source]) detail.append(sourceLink(label, url));
  body.append(detail);
  if (areaName) {
   body.append(element('p', 'reg-context', 'Esta explicación corresponde al área protegida. Los mapas de cobertura no miden cómo cambió el servicio entre años.'));
   const link = sourceLink('Ver los servicios en la ficha de ' + areaName, 'index.html?area=' + encodeURIComponent(id) + '&view=ficha');
   body.append(link);
  }
  return body;
 }
 window.BioSIGRegulation = Object.freeze({card});
})();
