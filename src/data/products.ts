// Los precios "cash" son en EFECTIVO (lo que pasó el cliente).
// El precio de lista que se muestra = cash + 10%. En la ficha se aclara
// "Lista de precio" y "Efectivo" (ambos visibles). Editá solo los "cash".

export type Variant = {
  label?: string; // ej "Chica" / "Grande". Omitir si es único.
  cash: number; // precio efectivo
};

export type Product = {
  id: string;
  name: string;
  description: string;
  category: string;
  images: string[]; // primera = portada
  variants: Variant[]; // vacío = "Consultar"
  featured?: boolean;
  sinStock?: boolean; // true = se muestra "Sin stock" y no se ofrece para comprar
};

export const RECARGO = 0.1; // 10% de lista sobre efectivo

export const products: Product[] = [
  {
    id: "tutor-casita",
    name: "Tutor + Casita Decorativa",
    description: "Tutor de hierro con gancho y casita decorativa colgante. Para jardín o macetas.",
    category: "Jardín",
    images: ["/products/tutor-casita/1.jpeg"],
    variants: [
      { label: "Chica", cash: 30500 },
      { label: "Grande", cash: 43500 },
    ],
    featured: true,
  },
  {
    id: "tutor-pajarito-casita",
    name: "Tutor con Pajarito + Casita Decorativa",
    description: "Tutor de hierro con pajarito en la rama y casita decorativa colgante. Para jardín o macetas.",
    category: "Jardín",
    images: ["/products/tutor-pajarito-casita/1.jpeg"],
    variants: [
      { label: "Chica", cash: 33500 },
      { label: "Grande", cash: 45500 },
    ],
  },
  {
    id: "fanales-x3",
    name: "Fanales x3",
    description: "Set de tres fanales de hierro en tres alturas: 30, 40 y 50 cm. Para combinar.",
    category: "Iluminación",
    images: [
      "/products/fanales-x3/1.jpeg",
      "/products/fanales-x3/2.jpeg",
      "/products/fanales-x3/3.jpeg",
    ],
    variants: [{ cash: 82500 }],
  },
  {
    id: "plafon-calado",
    name: "Plafón de Hierro Decorativo Calado",
    description: "Plafón de pared en hierro calado. Proyecta un juego de luces y sombras sobre la pared y el techo. Medidas: grande 80 cm, mediano 60 cm.",
    category: "Iluminación",
    images: [
      "/products/plafon-calado/1.jpeg",
      "/products/plafon-calado/2.jpeg",
      "/products/plafon-calado/3.jpeg",
    ],
    variants: [
      { label: "Grande 80 cm", cash: 150000 },
      { label: "Mediano 60 cm", cash: 110000 },
      { label: "Chico", cash: 70000 },
    ],
    featured: true,
  },
  {
    id: "porta-vela",
    name: "Porta Vela",
    description: "Portavela de hierro forjado. Terminación artesanal.",
    category: "Deco",
    images: [
      "/products/porta-vela/1.jpeg",
      "/products/porta-vela/2.jpeg",
      "/products/porta-vela/3.jpeg",
      "/products/porta-vela/4.jpeg",
    ],
    variants: [{ cash: 15500 }],
    featured: true,
  },
  {
    id: "caracol-porta-espiral",
    name: "Caracol Porta Espiral",
    description: "Porta espiral con forma de caracol en hierro. Para exterior. Medida: 15 cm.",
    category: "Deco",
    images: [
      "/products/caracol-porta-espiral/1.jpeg",
      "/products/caracol-porta-espiral/2.jpeg",
      "/products/caracol-porta-espiral/3.jpeg",
    ],
    variants: [{ cash: 13500 }],
  },
  {
    id: "conejo-macetero",
    name: "Conejo de Macetero",
    description: "Conejo decorativo de hierro para macetero. Detalle para el jardín.",
    category: "Jardín",
    images: [
      "/products/conejo-macetero/1.jpeg",
      "/products/conejo-macetero/2.jpeg",
    ],
    variants: [{ label: "Mediano", cash: 23500 }],
  },
  {
    id: "mariposa-decorativa",
    name: "Mariposa Decorativa",
    description: "Mariposa de hierro para decoración. Pieza artesanal.",
    category: "Deco",
    images: [
      "/products/mariposa-decorativa/1.jpeg",
      "/products/mariposa-decorativa/2.jpeg",
    ],
    variants: [{ cash: 69600 }],
  },
  {
    id: "mariposa-pared",
    name: "Mariposa de Pared",
    description: "Mariposa de hierro para colgar en la pared. Terminación a mano.",
    category: "Deco",
    images: ["/products/mariposa-pared/1.jpeg"],
    variants: [],
  },
  {
    id: "espejo-calado-negro",
    name: "Espejo Grande Calado en Negro",
    description: "Espejo redondo con marco de hierro calado, terminación negra. Pieza artesanal.",
    category: "Deco",
    images: ["/products/espejo-calado-negro/1.jpeg"],
    variants: [{ cash: 42500 }],
  },
  {
    id: "espejo-calado-oxido",
    name: "Espejo Calado en Óxido",
    description: "Espejo redondo con marco de hierro calado, terminación óxido. Pieza artesanal. Fotos: grande, mediano y chico.",
    category: "Deco",
    images: [
      "/products/espejo-calado-oxido/1.jpeg",
      "/products/espejo-calado-oxido/2.jpeg",
      "/products/espejo-calado-oxido/3.jpeg",
    ],
    variants: [
      { label: "Grande", cash: 44500 },
      { label: "Mediano", cash: 39500 },
      { label: "Chico", cash: 32500 },
      { label: "Set completo (x3)", cash: 100000 },
    ],
  },
  {
    id: "porta-corchos",
    name: "Porta Corchos",
    description: "Porta corchos de hierro. Guarda y decora con tus corchos.",
    category: "Cocina",
    images: [
      "/products/porta-corchos/3.jpeg",
      "/products/porta-corchos/1.jpeg",
      "/products/porta-corchos/2.jpeg",
    ],
    variants: [{ cash: 85500 }],
  },
  {
    id: "porta-manguera",
    name: "Porta Manguera",
    description: "Soporte de hierro para manguera. Resistente, para exterior. Medida: 35 cm, profundidad 15 cm.",
    category: "Jardín",
    images: [
      "/products/porta-manguera/1.jpeg",
      "/products/porta-manguera/2.jpeg",
      "/products/porta-manguera/3.jpeg",
      "/products/porta-manguera/4.jpeg",
      "/products/porta-manguera/5.jpeg",
      "/products/porta-manguera/6.jpeg",
    ],
    variants: [
      { label: "Común", cash: 56500 },
      { label: "Óxido", cash: 58500 },
    ],
  },
  {
    id: "porta-rollo",
    name: "Porta Rollo",
    description: "Porta rollo de cocina en hierro. Diseño artesanal.",
    category: "Cocina",
    images: ["/products/porta-rollo/1.jpeg", "/products/porta-rollo/2.jpeg"],
    variants: [{ cash: 20000 }],
  },
  {
    id: "tutores-frase",
    name: "Tutores Con Frase",
    description: "Tutores de hierro con frase para plantas. Detalle para el jardín. Altura: 80 cm.",
    category: "Jardín",
    images: [
      "/products/tutores-frase/1.jpeg",
      "/products/tutores-frase/2.jpeg",
      "/products/tutores-frase/3.jpeg",
    ],
    variants: [{ cash: 22500 }],
  },
  {
    id: "tutores-mariposa",
    name: "Tutores Mariposa",
    description: "Tutor de hierro con mariposa para plantas. Altura: 80 cm.",
    category: "Jardín",
    images: [
      "/products/tutores-chico-mariposa/1.jpeg",
      "/products/tutores-chico-mariposa/2.jpeg",
    ],
    variants: [{ cash: 12500 }],
  },
  {
    id: "tutores-hongos",
    name: "Tutores Hongos",
    description: "Tutor de hierro con hongos para plantas. Detalle para el jardín.",
    category: "Jardín",
    images: [
      "/products/tutores-hongos/1.jpeg",
      "/products/tutores-hongos/2.jpeg",
    ],
    variants: [{ cash: 20000 }],
  },
  {
    id: "tutores-medianos",
    name: "Tutores Medianos",
    description: "Tutor de hierro mediano para plantas. Altura: 60 cm.",
    category: "Jardín",
    images: [
      "/products/tutores-medianos/1.jpeg",
      "/products/tutores-medianos/2.jpeg",
    ],
    variants: [{ cash: 9000 }],
  },
  {
    id: "porta-rollo-mandala",
    name: "Porta Rollo Mandala",
    description: "Porta rollo / servilletero de hierro con diseño mandala.",
    category: "Cocina",
    images: ["/products/porta-rollo-mandala/1.jpeg"],
    variants: [{ cash: 19000 }],
  },
  {
    id: "mesita",
    name: "Mesita",
    description: "Mesa auxiliar de hierro con terminación artesanal. Pieza única. Medida: 60 x 60 cm.",
    category: "Muebles",
    images: ["/products/mesita/1.jpeg", "/products/mesita/2.jpeg"],
    variants: [{ cash: 78500 }],
    sinStock: true,
  },
];

export const categories = [
  "Todos",
  ...Array.from(new Set(products.map((p) => p.category))),
];

// Helpers de precio
export const listPrice = (cash: number) => Math.round(cash * (1 + RECARGO));

export function formatARS(n: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(n);
}
